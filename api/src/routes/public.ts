import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import crypto from 'crypto';
import { prisma } from '../lib/prisma';
import { sendEmail, sendWhatsApp } from '../services/notification';

const assessmentLeadSchema = z.object({
  parentName: z.string().min(2),
  email: z.string().email(),
  phoneWhatsapp: z.string().min(6),
  country: z.enum(['GB', 'CA', 'OTHER']).default('GB'),
  childFirstName: z.string().min(1),
  yearGroup: z.string().min(1),
  examTarget: z.enum(['11+', 'GCSE', 'KS2_KS3', 'CA_4_12', 'other']),
  mainStruggles: z.string().optional(),
  preferredDaysTimes: z.string().optional(),
  heardAbout: z.enum([
    'Facebook',
    'Instagram',
    'TikTok',
    'Google',
    'church/community',
    'friend referral',
    'ambassador code',
  ]),
  referralCode: z.string().optional(),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
});

function defaultTimezoneForCountry(country: string): string {
  if (country === 'CA') return 'America/Toronto';
  return 'Europe/London';
}

export async function publicRoutes(app: FastifyInstance) {
  app.get('/packages', async () => {
    const packages = await prisma.package.findMany({
      where: { active: true },
      include: { prices: true },
      orderBy: { lessonsPerMonth: 'asc' },
    });

    return {
      packages: packages.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        lessonsPerMonth: p.lessonsPerMonth,
        durationMin: p.durationMin,
        maxRolloverCredits: p.maxRolloverCredits,
        isAssessment: p.isAssessment,
        prices: p.prices.map((pr) => ({
          currency: pr.currency,
          amountMinor: Number(pr.amountMinor),
        })),
      })),
    };
  });

  app.post(
    '/leads/assessment',
    {
      config: {
        rateLimit: { max: 10, timeWindow: '1 minute' },
      },
    },
    async (request, reply) => {
      const body = assessmentLeadSchema.parse(request.body);
      const emailLower = body.email.toLowerCase();
      const timezone = defaultTimezoneForCountry(body.country);

      let parentUser = await prisma.user.findUnique({ where: { email: emailLower } });

      if (!parentUser) {
        parentUser = await prisma.user.create({
          data: {
            email: emailLower,
            role: 'parent',
            fullName: body.parentName,
            phoneWhatsapp: body.phoneWhatsapp,
            country: body.country === 'OTHER' ? 'GB' : body.country,
            timezone,
            emailVerified: false,
            parentProfile: {
              create: {
                referralCode: `SAUCE-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
                referredByCode: body.referralCode || null,
              },
            },
            students: {
              create: {
                firstName: body.childFirstName,
                yearGroup: body.yearGroup,
                curriculum: body.country === 'CA' ? 'CA' : 'UK',
                examTarget: body.examTarget,
                notes: body.mainStruggles,
              },
            },
          },
        });
      }

      const lead = await prisma.lead.create({
        data: {
          parentUserId: parentUser.id,
          parentName: body.parentName,
          email: emailLower,
          phoneWhatsapp: body.phoneWhatsapp,
          country: body.country,
          childFirstName: body.childFirstName,
          yearGroup: body.yearGroup,
          examTarget: body.examTarget,
          mainStruggles: body.mainStruggles,
          preferredDaysTimes: body.preferredDaysTimes,
          heardAbout: body.heardAbout,
          referralCode: body.referralCode,
          utmSource: body.utmSource,
          utmMedium: body.utmMedium,
          utmCampaign: body.utmCampaign,
          stage: 'new',
        },
      });

      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

      await sendEmail({
        userId: parentUser.id,
        recipient: emailLower,
        template: 'lead_assessment_confirmation',
        subject: `We've received ${body.childFirstName}'s Free Maths Assessment request!`,
        text: `Hi ${body.parentName}, thank you for booking a free maths assessment for ${body.childFirstName} (${body.examTarget}). Our academic coordinator will confirm your slot shortly. Set your password at ${frontendUrl}/login`,
      });

      await sendWhatsApp({
        userId: parentUser.id,
        recipient: body.phoneWhatsapp,
        template: 'lead_assessment_confirmation',
        text: `Hi ${body.parentName}! Thanks for booking ${body.childFirstName}'s FREE 30-min maths assessment with Sauce Acad. We'll confirm your slot shortly.`,
      });

      return reply.status(201).send({
        leadId: lead.id,
        message: 'Assessment request received',
      });
    }
  );
}
