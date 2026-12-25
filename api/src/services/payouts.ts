import { prisma } from '../lib/prisma';

const PAYABLE_STATUSES = ['confirmed', 'cancelled_late', 'no_show_student'] as const;

export const AUTO_CONFIRM_HOURS = 48;

/** Lessons the parent hasn't disputed within 48h of the tutor's notes are confirmed. */
export async function autoConfirmCompletedLessons() {
  const cutoff = new Date(Date.now() - AUTO_CONFIRM_HOURS * 3600 * 1000);
  const res = await prisma.lesson.updateMany({
    where: { status: 'completed_by_tutor', completedAt: { lte: cutoff } },
    data: { status: 'confirmed' },
  });
  return res.count;
}

export async function generateDraftPayoutRun(periodStart: Date, periodEnd: Date) {
  await autoConfirmCompletedLessons();
  const lessons = await prisma.lesson.findMany({
    where: {
      status: { in: [...PAYABLE_STATUSES] },
      startUtc: { gte: periodStart, lte: periodEnd },
    },
    include: {
      match: {
        include: { tutor: true },
      },
    },
  });

  const byTutor = new Map<string, { count: number; rateKobo: bigint }>();
  for (const l of lessons) {
    const t = l.match.tutor;
    const prev = byTutor.get(t.id) || { count: 0, rateKobo: t.hourlyRateNgnKobo };
    prev.count += 1;
    byTutor.set(t.id, prev);
  }

  const run = await prisma.payoutRun.create({
    data: {
      periodStart,
      periodEnd,
      status: 'draft',
      items: {
        create: Array.from(byTutor.entries()).map(([tutorId, info]) => ({
          tutorId,
          lessonsCount: info.count,
          amountKobo: BigInt(info.count) * info.rateKobo,
          status: 'pending',
        })),
      },
    },
    include: {
      items: {
        include: {
          tutor: { include: { user: { select: { fullName: true } } } },
        },
      },
    },
  });

  return run;
}

export async function approveAndSendPayoutRun(runId: string, adminId: string) {
  const run = await prisma.payoutRun.findUnique({
    where: { id: runId },
    include: { items: true },
  });
  if (!run) throw new Error('Payout run not found');

  await prisma.payoutRun.update({
    where: { id: runId },
    data: { status: 'approved', approvedBy: adminId, approvedAt: new Date() },
  });

  for (const item of run.items) {
    // In production, call Flutterwave Transfers API; in dev, mark succeeded
    await prisma.payoutItem.update({
      where: { id: item.id },
      data: {
        status: 'succeeded',
        providerRef: `FLW-TRF-${item.id.slice(0, 8).toUpperCase()}`,
      },
    });
  }

  return prisma.payoutRun.update({
    where: { id: runId },
    data: { status: 'completed' },
  });
}
