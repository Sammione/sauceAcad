import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, requireRole } from '../lib/permissions';
import { createMeetEvent } from '../services/calendar';
import { sendEmail } from '../services/notification';
import { generateDraftPayoutRun, approveAndSendPayoutRun } from '../services/payouts';

const reviewTutorSchema = z.object({
  status: z.enum(['approved', 'rejected', 'suspended', 'under_review']),
  hourlyRateNgnKobo: z.number().int().min(0).optional(),
});

export async function adminRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authenticate);
  app.addHook('preHandler', requireRole('admin'));

  app.get('/leads', async () => {
    const leads = await prisma.lead.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return { leads };
  });

  app.patch('/leads/:id', async (request) => {
    const { id } = request.params as { id: string };
    const body = z
      .object({
        stage: z.enum([
          'new',
          'assessment_booked',
          'assessed',
          'matched',
          'paid',
          'active',
          'churned',
        ]),
      })
      .parse(request.body);
    const lead = await prisma.lead.update({ where: { id }, data: { stage: body.stage } });
    await prisma.auditLog.create({
      data: {
        actorId: request.user!.sub,
        action: `lead.${body.stage}`,
        entityType: 'lead',
        entityId: id,
        metadata: { stage: body.stage },
      },
    });
    return { lead };
  });

  app.get('/tutors', async () => {
    const tutors = await prisma.tutorProfile.findMany({
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            country: true,
            timezone: true,
          },
        },
        documents: true,
        bankAccount: {
          select: { bankName: true, accountName: true, verified: true },
        },
        availability: { orderBy: [{ weekday: 'asc' }, { startTime: 'asc' }] },
        _count: { select: { matches: { where: { status: 'active' } } } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      tutors: tutors.map((t) => ({
        ...t,
        hourlyRateNgnKobo: Number(t.hourlyRateNgnKobo),
      })),
    };
  });

  app.patch('/tutors/:id/review', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = reviewTutorSchema.parse(request.body);

    const tutor = await prisma.tutorProfile.findUnique({ where: { id } });
    if (!tutor) return reply.status(404).send({ error: 'Tutor not found' });

    const updated = await prisma.tutorProfile.update({
      where: { id },
      data: {
        status: body.status,
        ...(body.hourlyRateNgnKobo !== undefined
          ? { hourlyRateNgnKobo: BigInt(body.hourlyRateNgnKobo) }
          : {}),
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: request.user!.sub,
        action: `tutor.${body.status}`,
        entityType: 'tutor_profile',
        entityId: id,
        metadata: {
          status: body.status,
          hourlyRateNgnKobo: body.hourlyRateNgnKobo,
        },
      },
    });

    return {
      tutor: {
        ...updated,
        hourlyRateNgnKobo: Number(updated.hourlyRateNgnKobo),
      },
    };
  });

  app.get('/students', async () => {
    const students = await prisma.student.findMany({
      include: {
        parent: { select: { fullName: true, email: true, timezone: true } },
        matches: {
          where: { status: 'active' },
          include: {
            tutor: { include: { user: { select: { fullName: true } } } },
            lessons: {
              where: { status: 'scheduled', startUtc: { gte: new Date() } },
              orderBy: { startUtc: 'asc' },
              take: 1,
            },
            _count: { select: { lessons: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return { students };
  });

  app.post('/matches', async (request, reply) => {
    const body = z
      .object({ studentId: z.string().uuid(), tutorId: z.string().uuid() })
      .parse(request.body);

    const existing = await prisma.match.findFirst({
      where: { studentId: body.studentId, status: 'active' },
    });
    if (existing) {
      return reply
        .status(409)
        .send({ error: 'This student already has an active tutor match', matchId: existing.id });
    }

    const tutorProfile = await prisma.tutorProfile.findUnique({ where: { id: body.tutorId } });
    if (!tutorProfile || tutorProfile.status !== 'approved') {
      return reply.status(400).send({ error: 'Tutor must be approved before matching' });
    }

    const match = await prisma.match.create({
      data: {
        studentId: body.studentId,
        tutorId: body.tutorId,
        status: 'active',
      },
      include: {
        student: { include: { parent: true } },
        tutor: { include: { user: true } },
      },
    });

    // Open a monitored parent ↔ tutor conversation for this student.
    const convo = await prisma.conversation.findFirst({
      where: {
        parentId: match.student.parentId,
        tutorId: match.tutorId,
        studentId: match.studentId,
      },
    });
    if (!convo) {
      await prisma.conversation.create({
        data: {
          parentId: match.student.parentId,
          tutorId: match.tutorId,
          studentId: match.studentId,
        },
      });
    }

    await prisma.lead.updateMany({
      where: { parentUserId: match.student.parentId, stage: { in: ['new', 'assessment_booked', 'assessed'] } },
      data: { stage: 'matched' },
    });

    await prisma.auditLog.create({
      data: {
        actorId: request.user!.sub,
        action: 'match.created',
        entityType: 'match',
        entityId: match.id,
        metadata: { studentId: match.studentId, tutorId: match.tutorId },
      },
    });

    await sendEmail({
      userId: match.student.parentId,
      recipient: match.student.parent.email,
      template: 'match_created_parent',
      subject: `Great news! ${match.student.firstName} has been matched with a tutor`,
      text: `Hi ${match.student.parent.fullName}, we've matched ${match.student.firstName} with ${match.tutor.user.fullName.split(' ')[0]}. Log in to view your tutor's profile and upcoming lessons.`,
    });

    return reply.status(201).send({ match });
  });

  app.post('/lessons/recurring', async (request, reply) => {
    const body = z
      .object({
        matchId: z.string().uuid(),
        type: z.enum(['assessment', 'regular']).default('regular'),
        firstStartUtc: z.string().datetime(),
        durationMin: z.number().int().min(30).max(120).default(60),
        weeks: z.number().int().min(1).max(12).default(4),
      })
      .parse(request.body);

    const firstDate = new Date(body.firstStartUtc);
    const createdLessons = [];

    for (let i = 0; i < body.weeks; i++) {
      const startUtc = new Date(firstDate.getTime() + i * 7 * 24 * 60 * 60 * 1000);
      const { meetLink, calendarEventId } = await createMeetEvent({
        summary: `Sauce Acad Maths (${body.type})`,
        startUtc,
        durationMin: body.durationMin,
      });

      const lesson = await prisma.lesson.create({
        data: {
          matchId: body.matchId,
          type: body.type,
          startUtc,
          durationMin: body.durationMin,
          meetLink,
          calendarEventId,
          status: 'scheduled',
        },
      });
      createdLessons.push(lesson);
    }

    return reply.status(201).send({ lessons: createdLessons });
  });

  app.get('/payouts', async () => {
    const runs = await prisma.payoutRun.findMany({
      include: {
        items: {
          include: { tutor: { include: { user: { select: { fullName: true } } } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      runs: runs.map((r) => ({
        ...r,
        items: r.items.map((i) => ({
          ...i,
          amountKobo: Number(i.amountKobo),
          adjustmentsKobo: Number(i.adjustmentsKobo),
        })),
      })),
    };
  });

  app.post('/payouts/generate', async (request, reply) => {
    const body = z
      .object({
        periodStart: z.string().datetime(),
        periodEnd: z.string().datetime(),
      })
      .parse(request.body);

    const run = await generateDraftPayoutRun(
      new Date(body.periodStart),
      new Date(body.periodEnd)
    );

    return reply.status(201).send({
      run: {
        ...run,
        items: run.items.map((i) => ({
          ...i,
          amountKobo: Number(i.amountKobo),
          adjustmentsKobo: Number(i.adjustmentsKobo),
        })),
      },
    });
  });

  app.post('/payouts/:id/approve', async (request) => {
    const { id } = request.params as { id: string };
    const run = await approveAndSendPayoutRun(id, request.user!.sub);
    return { run };
  });

  app.get('/payouts/:id/csv', async (request, reply) => {
    const { id } = request.params as { id: string };
    const run = await prisma.payoutRun.findUnique({
      where: { id },
      include: {
        items: { include: { tutor: { include: { user: true } } } },
      },
    });
    if (!run) return reply.status(404).send({ error: 'Payout run not found' });

    const rows = [
      'Tutor,Lessons,Amount (NGN),Status,Reference',
      ...run.items.map(
        (i) =>
          `"${i.tutor.user.fullName}",${i.lessonsCount},${(Number(i.amountKobo) / 100).toFixed(2)},${i.status},${i.providerRef || ''}`
      ),
    ];

    reply.header('Content-Type', 'text/csv');
    reply.header('Content-Disposition', `attachment; filename="payout-${id.slice(0, 8)}.csv"`);
    return rows.join('\n');
  });

  app.get('/messaging/flagged', async () => {
    const messages = await prisma.message.findMany({
      where: { flagged: true },
      include: { sender: { select: { fullName: true, role: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return { messages };
  });

  app.get('/analytics/overview', async () => {
    const [totalLeads, activeStudents, approvedTutors, completedLessons, succeededPayments] =
      await Promise.all([
        prisma.lead.count(),
        prisma.student.count(),
        prisma.tutorProfile.count({ where: { status: 'approved' } }),
        prisma.lesson.count({ where: { status: { in: ['completed_by_tutor', 'confirmed'] } } }),
        prisma.payment.aggregate({
          where: { status: 'succeeded' },
          _sum: { amountMinor: true },
        }),
      ]);

    return {
      totalLeads,
      activeStudents,
      approvedTutors,
      completedLessons,
      totalRevenueMinor: Number(succeededPayments._sum.amountMinor || 0),
    };
  });

  app.get('/audit-logs', async () => {
    const logs = await prisma.auditLog.findMany({
      include: { actor: { select: { fullName: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return { logs };
  });
}
