import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 12);

  // 1. Admin
  await prisma.user.upsert({
    where: { email: 'admin@sauceacad.com' },
    update: {},
    create: {
      email: 'admin@sauceacad.com',
      passwordHash,
      role: 'admin',
      fullName: 'Adaeze Okafor (Admin)',
      country: 'GB',
      timezone: 'Europe/London',
      emailVerified: true,
    },
  });

  // 2. Three Tutors (Nigeria)
  const tutors = [
    {
      email: 'chidi.tutor@sauceacad.com',
      fullName: 'Chidi Nwosu',
      bio: 'First-class Mathematics graduate with 7 years of 11+ and GCSE coaching experience.',
      subjects: ['11+ Maths', 'GCSE Maths'],
      levels: ['11+', 'GCSE', 'KS3'],
      qualifications: 'BSc Mathematics (UNILAG), QTS',
      hourlyRateNgnKobo: BigInt(600000), // ₦6,000/hr
      highlighted: true,
    },
    {
      email: 'amaka.tutor@sauceacad.com',
      fullName: 'Amaka Eze',
      bio: 'Specialist in building confidence for anxious learners in KS2, 11+ and Canadian Grades 4-10.',
      subjects: ['11+ Maths', 'KS2/KS3', 'Canadian Maths'],
      levels: ['11+', 'KS2', 'KS3', 'CA_4_12'],
      qualifications: 'BEd Mathematics, PGDE',
      hourlyRateNgnKobo: BigInt(550000), // ₦5,500/hr
      highlighted: true,
    },
    {
      email: 'tunde.tutor@sauceacad.com',
      fullName: 'Tunde Adeyemi',
      bio: 'GCSE Higher & Canadian Grade 11-12 calculus and algebra specialist.',
      subjects: ['GCSE Maths', 'Canadian Maths'],
      levels: ['GCSE', 'CA_4_12'],
      qualifications: 'MSc Applied Mathematics (UI)',
      hourlyRateNgnKobo: BigInt(650000), // ₦6,500/hr
      highlighted: false,
    },
  ];

  for (const t of tutors) {
    await prisma.user.upsert({
      where: { email: t.email },
      update: {},
      create: {
        email: t.email,
        passwordHash,
        role: 'tutor',
        fullName: t.fullName,
        country: 'NG',
        timezone: 'Africa/Lagos',
        emailVerified: true,
        tutorProfile: {
          create: {
            bio: t.bio,
            subjects: t.subjects,
            levels: t.levels,
            qualifications: t.qualifications,
            experienceYears: 5,
            hourlyRateNgnKobo: t.hourlyRateNgnKobo,
            status: 'approved',
            ratingAvg: 4.9,
            highlighted: t.highlighted,
          },
        },
      },
    });
  }

  // 3. Three Parents with Children (UK & Canada)
  const parents = [
    {
      email: 'folake.parent@example.com',
      fullName: 'Folake Balogun',
      country: 'GB',
      timezone: 'Europe/London',
      referralCode: 'FOLAKE10',
      child: { firstName: 'Tomi', yearGroup: 'Year 5', curriculum: 'UK', examTarget: '11+' },
    },
    {
      email: 'david.parent@example.com',
      fullName: 'David Mensah',
      country: 'GB',
      timezone: 'Europe/London',
      referralCode: 'DAVID10',
      child: { firstName: 'Maya', yearGroup: 'Year 10', curriculum: 'UK', examTarget: 'GCSE' },
    },
    {
      email: 'ngozi.parent@example.com',
      fullName: 'Ngozi Chukwu',
      country: 'CA',
      timezone: 'America/Toronto',
      referralCode: 'NGOZI10',
      child: { firstName: 'Kamsi', yearGroup: 'Grade 8', curriculum: 'CA', examTarget: 'CA_4_12' },
    },
  ];

  for (const p of parents) {
    await prisma.user.upsert({
      where: { email: p.email },
      update: {},
      create: {
        email: p.email,
        passwordHash,
        role: 'parent',
        fullName: p.fullName,
        country: p.country,
        timezone: p.timezone,
        emailVerified: true,
        parentProfile: {
          create: { referralCode: p.referralCode },
        },
        students: {
          create: p.child,
        },
      },
    });
  }

  // 4. Default Packages (GBP & CAD)
  const packages = [
    {
      slug: 'free-assessment',
      name: 'Free Maths Assessment',
      lessonsPerMonth: 1,
      durationMin: 30,
      maxRolloverCredits: 0,
      isAssessment: true,
      gbp: BigInt(0),
      cad: BigInt(0),
    },
    {
      slug: 'starter',
      name: 'Starter',
      lessonsPerMonth: 4,
      durationMin: 60,
      maxRolloverCredits: 2,
      isAssessment: false,
      gbp: BigInt(8000), // £80.00
      cad: BigInt(13500), // CA$135.00
    },
    {
      slug: 'standard',
      name: 'Standard',
      lessonsPerMonth: 8,
      durationMin: 60,
      maxRolloverCredits: 2,
      isAssessment: false,
      gbp: BigInt(15000), // £150.00
      cad: BigInt(25500), // CA$255.00
    },
    {
      slug: 'exam-intensive',
      name: 'Exam Intensive',
      lessonsPerMonth: 12,
      durationMin: 60,
      maxRolloverCredits: 2,
      isAssessment: false,
      gbp: BigInt(21000), // £210.00
      cad: BigInt(36000), // CA$360.00
    },
  ];

  for (const pkg of packages) {
    const created = await prisma.package.upsert({
      where: { slug: pkg.slug },
      update: {},
      create: {
        slug: pkg.slug,
        name: pkg.name,
        lessonsPerMonth: pkg.lessonsPerMonth,
        durationMin: pkg.durationMin,
        maxRolloverCredits: pkg.maxRolloverCredits,
        isAssessment: pkg.isAssessment,
      },
    });

    await prisma.packagePrice.upsert({
      where: { packageId_currency: { packageId: created.id, currency: 'GBP' } },
      update: { amountMinor: pkg.gbp },
      create: { packageId: created.id, currency: 'GBP', amountMinor: pkg.gbp },
    });

    await prisma.packagePrice.upsert({
      where: { packageId_currency: { packageId: created.id, currency: 'CAD' } },
      update: { amountMinor: pkg.cad },
      create: { packageId: created.id, currency: 'CAD', amountMinor: pkg.cad },
    });
  }

  console.log('Seed completed: 1 admin, 3 tutors, 3 parents+children, 4 packages.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
