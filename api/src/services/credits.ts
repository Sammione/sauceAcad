import { prisma } from '../lib/prisma';

export async function getStudentCreditBalance(studentId: string): Promise<number> {
  const agg = await prisma.lessonCredit.aggregate({
    where: { studentId },
    _sum: { delta: true },
  });
  return agg._sum.delta || 0;
}

export async function grantPackageCredits(params: {
  studentId: string;
  subscriptionId: string;
  lessonsCount: number;
  expiresAt: Date;
}) {
  return prisma.lessonCredit.create({
    data: {
      studentId: params.studentId,
      subscriptionId: params.subscriptionId,
      delta: params.lessonsCount,
      entryType: 'grant',
      expiresAt: params.expiresAt,
    },
  });
}

export async function releaseLessonCredit(studentId: string, lessonId: string) {
  return prisma.lessonCredit.create({
    data: {
      studentId,
      lessonId,
      delta: 1,
      entryType: 'release',
    },
  });
}

export async function consumeLessonCredit(studentId: string, lessonId: string) {
  return prisma.lessonCredit.create({
    data: {
      studentId,
      lessonId,
      delta: -1,
      entryType: 'consume',
    },
  });
}
