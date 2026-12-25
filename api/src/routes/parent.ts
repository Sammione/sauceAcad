import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import crypto from 'crypto';
import { prisma } from '../lib/prisma';
import { authenticate, requireRole } from '../lib/permissions';
import { paymentProvider } from '../services/payment';
import { autoConfirmCompletedLessons } from '../services/payouts';
import {
  getStudentCreditBalance,
  releaseLessonCredit,
  consumeLessonCredit,
} from '../services/credits';

export async function parentRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authenticate);
  app.addHook('preHandler', requireRole('parent'));

  app.get('/students', async (request) => {
    const students = await prisma.student.findMany({
      where: { parentId: request.user!.sub },
      include: {
        matches: {
          where: { status: 'active' },
          include: {
            tutor: {
              select: {
                id: true,
                bio: true,
                qualifications: true,
                photoUrl: true,
                user: { select: { fullName: true } },
              },
            },
          },
        },
      },
    });
    return { students };
  });

  app.get('/lessons', async (request) => {
    await autoConfirmCompletedLessons();
    const lessons = await prisma.lesson.findMany({
      where: { match: { student: { parentId: request.user!.sub } } },
      include: {
        match: {
          include: {
            student: { select: { firstName: true, yearGroup: true } },
            tutor: { select: { user: { select: { fullName: true } } } },
          },
        },
      },
      orderBy: { startUtc: 'asc' },
    });
    return { lessons };
  });

  app.get('/credits', async (request) => {
    const students = await prisma.student.findMany({
      where: { parentId: request.user!.sub },
      select: { id: true, firstName: true },
    });

    const balances = await Promise.all(
      students.map(async (s) => ({
        studentId: s.id,
        firstName: s.firstName,
        credits: await getStudentCreditBalance(s.id),
      }))
    );

    return { balances };
  });

  app.post('/checkout', async (request, reply) => {
    const body = z
      .object({
        studentId: z.string().uuid(),
        packageSlug: z.string(),
        currency: z.enum(['GBP', 'CAD']),
      })
      .parse(request.body);

    const user = await prisma.user.findUnique({ where: { id: request.user!.sub } });
    const pkg = await prisma.package.findUnique({
      where: { slug: body.packageSlug },
      include: { prices: true },
    });

    if (!user || !pkg) {
      return reply.status(404).send({ error: 'User or package not found' });
    }

    const price = pkg.prices.find((p) => p.currency === body.currency);
    if (!price) {
      return reply.status(400).send({ error: 'Currency not available for package' });
    }

    const txRef = `SAUCE-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

    await prisma.payment.create({
      data: {
        parentId: user.id,
        provider: 'flutterwave',
        providerRef: txRef,
        amountMinor: price.amountMinor,
        currency: body.currency,
        status: 'pending',
      },
    });

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const { checkoutUrl } = await paymentProvider.createCheckout({
      txRef,
      amountMinor: Number(price.amountMinor),
      currency: body.currency,
      customerEmail: user.email,
      customerName: user.fullName,
      redirectUrl: `${frontendUrl}/parent`,
      meta: {
        parentId: user.id,
        studentId: body.studentId,
        packageId: pkg.id,
      },
    });

    return { checkoutUrl, txRef };
  });

  app.post('/lessons/:id/cancel', async (request, reply) => {
    const { id } = request.params as { id: string };
    const lesson = await prisma.lesson.findUnique({
      where: { id },
      include: { match: { include: { student: true } } },
    });

    if (!lesson || lesson.match.student.parentId !== request.user!.sub) {
      return reply.status(404).send({ error: 'Lesson not found' });
    }

    const hoursUntil = (lesson.startUtc.getTime() - Date.now()) / 3600000;
    const isEarly = hoursUntil > 24;

    const updated = await prisma.lesson.update({
      where: { id },
      data: { status: isEarly ? 'cancelled_early' : 'cancelled_late' },
    });

    if (isEarly) {
      await releaseLessonCredit(lesson.match.studentId, lesson.id);
    } else {
      await consumeLessonCredit(lesson.match.studentId, lesson.id);
    }

    return { lesson: updated, creditReleased: isEarly };
  });

  app.post('/lessons/:id/review', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = z
      .object({
        rating: z.number().int().min(1).max(5),
        comment: z.string().max(1000).optional(),
      })
      .parse(request.body);

    const lesson = await prisma.lesson.findUnique({
      where: { id },
      include: { match: { include: { student: true } } },
    });

    if (!lesson || lesson.match.student.parentId !== request.user!.sub) {
      return reply.status(404).send({ error: 'Lesson not found' });
    }

    const review = await prisma.review.create({
      data: {
        lessonId: lesson.id,
        parentId: request.user!.sub,
        tutorId: lesson.match.tutorId,
        rating: body.rating,
        comment: body.comment,
      },
    });

    // A parent rating a completed lesson confirms it for tutor payout.
    if (lesson.status === 'completed_by_tutor') {
      await prisma.lesson.update({ where: { id: lesson.id }, data: { status: 'confirmed' } });
    }

    return reply.status(201).send({ review });
  });
}
