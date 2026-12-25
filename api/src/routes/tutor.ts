import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, requireRole } from '../lib/permissions';
import { encryptSensitive } from '../lib/security';
import { autoConfirmCompletedLessons } from '../services/payouts';

const profileSchema = z.object({
  bio: z.string().min(10).max(1000).optional(),
  subjects: z.array(z.string()).optional(),
  levels: z.array(z.string()).optional(),
  qualifications: z.string().optional(),
  experienceYears: z.number().int().min(0).max(50).optional(),
  introVideoUrl: z.string().url().optional().or(z.literal('')),
  photoUrl: z.string().url().optional().or(z.literal('')),
});

const documentSchema = z.object({
  docType: z.enum(['id_card', 'certificate', 'police_check']),
  fileKey: z.string().min(3),
});

const bankSchema = z.object({
  bankCode: z.string().min(2),
  bankName: z.string().min(2),
  accountNumber: z.string().regex(/^\d{10}$/, 'Nigerian NUBAN must be 10 digits'),
  accountName: z.string().min(2),
});

const availabilitySchema = z.object({
  slots: z.array(
    z.object({
      weekday: z.number().int().min(0).max(6),
      startTime: z.string().regex(/^\d{2}:\d{2}$/),
      endTime: z.string().regex(/^\d{2}:\d{2}$/),
      timezone: z.string().default('Africa/Lagos'),
    })
  ),
});

export async function tutorRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authenticate);
  app.addHook('preHandler', requireRole('tutor'));

  app.get('/profile', async (request) => {
    const profile = await prisma.tutorProfile.findUnique({
      where: { userId: request.user!.sub },
      include: {
        documents: true,
        bankAccount: {
          select: {
            bankCode: true,
            bankName: true,
            accountName: true,
            verified: true,
          },
        },
        availability: { orderBy: [{ weekday: 'asc' }, { startTime: 'asc' }] },
      },
    });
    return {
      profile: profile
        ? {
            ...profile,
            hourlyRateNgnKobo: Number(profile.hourlyRateNgnKobo),
          }
        : null,
    };
  });

  app.patch('/profile', async (request) => {
    const body = profileSchema.parse(request.body);
    const updated = await prisma.tutorProfile.update({
      where: { userId: request.user!.sub },
      data: {
        ...body,
        status: 'under_review',
      },
    });
    return {
      profile: {
        ...updated,
        hourlyRateNgnKobo: Number(updated.hourlyRateNgnKobo),
      },
    };
  });

  app.post('/documents', async (request, reply) => {
    const body = documentSchema.parse(request.body);
    const tutor = await prisma.tutorProfile.findUnique({
      where: { userId: request.user!.sub },
    });
    if (!tutor) return reply.status(404).send({ error: 'Tutor profile not found' });

    const doc = await prisma.tutorDocument.create({
      data: {
        tutorId: tutor.id,
        docType: body.docType,
        fileKey: body.fileKey,
        status: 'pending',
      },
    });
    return reply.status(201).send({ document: doc });
  });

  app.put('/bank-account', async (request, reply) => {
    const body = bankSchema.parse(request.body);
    const tutor = await prisma.tutorProfile.findUnique({
      where: { userId: request.user!.sub },
    });
    if (!tutor) return reply.status(404).send({ error: 'Tutor profile not found' });

    const encrypted = encryptSensitive(body.accountNumber);

    const bank = await prisma.tutorBankAccount.upsert({
      where: { tutorId: tutor.id },
      update: {
        bankCode: body.bankCode,
        bankName: body.bankName,
        accountNumberEncrypted: encrypted,
        accountName: body.accountName,
        verified: Boolean(process.env.FLW_SECRET_KEY) ? false : true,
      },
      create: {
        tutorId: tutor.id,
        bankCode: body.bankCode,
        bankName: body.bankName,
        accountNumberEncrypted: encrypted,
        accountName: body.accountName,
        verified: Boolean(process.env.FLW_SECRET_KEY) ? false : true,
      },
      select: {
        bankCode: true,
        bankName: true,
        accountName: true,
        verified: true,
      },
    });

    return { bankAccount: bank };
  });

  app.put('/availability', async (request, reply) => {
    const body = availabilitySchema.parse(request.body);
    const tutor = await prisma.tutorProfile.findUnique({
      where: { userId: request.user!.sub },
    });
    if (!tutor) return reply.status(404).send({ error: 'Tutor profile not found' });

    await prisma.$transaction([
      prisma.tutorAvailability.deleteMany({ where: { tutorId: tutor.id } }),
      prisma.tutorAvailability.createMany({
        data: body.slots.map((s) => ({
          tutorId: tutor.id,
          weekday: s.weekday,
          startTime: s.startTime,
          endTime: s.endTime,
          timezone: s.timezone,
        })),
      }),
    ]);

    const availability = await prisma.tutorAvailability.findMany({
      where: { tutorId: tutor.id },
      orderBy: [{ weekday: 'asc' }, { startTime: 'asc' }],
    });

    return { availability };
  });

  app.get('/lessons', async (request, reply) => {
    const tutor = await prisma.tutorProfile.findUnique({
      where: { userId: request.user!.sub },
    });
    if (!tutor) return reply.status(404).send({ error: 'Tutor profile not found' });

    const lessons = await prisma.lesson.findMany({
      where: { match: { tutorId: tutor.id } },
      include: {
        match: {
          include: {
            student: {
              select: { firstName: true, yearGroup: true, examTarget: true, notes: true },
            },
          },
        },
      },
      orderBy: { startUtc: 'asc' },
    });
    return { lessons };
  });

  app.post('/lessons/:id/complete', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = z
      .object({
        tutorNotes: z.string().min(5, 'Lesson notes are required'),
        homework: z.string().optional(),
        progressRating: z.number().int().min(1).max(5),
      })
      .parse(request.body);

    const owned = await prisma.lesson.findFirst({
      where: { id, match: { tutor: { userId: request.user!.sub } } },
    });
    if (!owned) return reply.status(404).send({ error: 'Lesson not found' });
    if (owned.status !== 'scheduled') {
      return reply.status(409).send({ error: 'Only scheduled lessons can be completed' });
    }

    const lesson = await prisma.lesson.update({
      where: { id },
      data: {
        status: 'completed_by_tutor',
        tutorNotes: body.tutorNotes,
        homework: body.homework,
        progressRating: body.progressRating,
        completedAt: new Date(),
      },
    });
    return { lesson };
  });

  app.get('/earnings', async (request, reply) => {
    await autoConfirmCompletedLessons();
    const tutor = await prisma.tutorProfile.findUnique({
      where: { userId: request.user!.sub },
    });
    if (!tutor) return reply.status(404).send({ error: 'Tutor profile not found' });

    const confirmedCount = await prisma.lesson.count({
      where: {
        match: { tutorId: tutor.id },
        status: { in: ['confirmed', 'cancelled_late', 'no_show_student'] },
      },
    });

    const pendingCount = await prisma.lesson.count({
      where: {
        match: { tutorId: tutor.id },
        status: 'completed_by_tutor',
      },
    });

    const items = await prisma.payoutItem.findMany({
      where: { tutorId: tutor.id },
      orderBy: { createdAt: 'desc' },
    });

    return {
      currency: 'NGN',
      hourlyRateNgnKobo: Number(tutor.hourlyRateNgnKobo),
      confirmedLessons: confirmedCount,
      pendingLessons: pendingCount,
      payoutHistory: items.map((i) => ({
        ...i,
        amountKobo: Number(i.amountKobo),
        adjustmentsKobo: Number(i.adjustmentsKobo),
      })),
    };
  });
}
