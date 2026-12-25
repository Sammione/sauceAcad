import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import crypto from 'crypto';
import { prisma } from '../lib/prisma';
import {
  hashPassword,
  verifyPassword,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
} from '../lib/security';
import { authenticate } from '../lib/permissions';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(2),
  phoneWhatsapp: z.string().optional(),
  country: z.enum(['GB', 'CA', 'NG']).default('GB'),
  role: z.enum(['parent', 'tutor']).default('parent'),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function defaultTimezoneForCountry(country: string): string {
  if (country === 'CA') return 'America/Toronto';
  if (country === 'NG') return 'Africa/Lagos';
  return 'Europe/London';
}

export async function authRoutes(app: FastifyInstance) {
  app.post('/register', async (request, reply) => {
    const body = registerSchema.parse(request.body);
    const existing = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    if (existing) {
      return reply.status(409).send({ error: 'An account with this email already exists' });
    }

    const passwordHash = await hashPassword(body.password);
    const timezone = defaultTimezoneForCountry(body.country);

    const user = await prisma.user.create({
      data: {
        email: body.email.toLowerCase(),
        passwordHash,
        role: body.role,
        fullName: body.fullName,
        phoneWhatsapp: body.phoneWhatsapp,
        country: body.country,
        timezone,
        ...(body.role === 'parent'
          ? {
              parentProfile: {
                create: {
                  referralCode: `SAUCE-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
                },
              },
            }
          : {
              tutorProfile: {
                create: {
                  status: 'applied',
                },
              },
            }),
      },
      select: {
        id: true,
        email: true,
        role: true,
        fullName: true,
        country: true,
        timezone: true,
        emailVerified: true,
      },
    });

    const accessToken = signAccessToken({ sub: user.id, role: user.role, email: user.email });
    const refreshToken = signRefreshToken(user.id);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    reply.setCookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/v1/auth',
      maxAge: 30 * 24 * 60 * 60,
    });

    return reply.status(201).send({ user, accessToken });
  });

  app.post('/login', async (request, reply) => {
    const body = loginSchema.parse(request.body);
    const user = await prisma.user.findUnique({
      where: { email: body.email.toLowerCase() },
    });

    if (!user || !user.passwordHash) {
      return reply.status(401).send({ error: 'Invalid email or password' });
    }

    const valid = await verifyPassword(body.password, user.passwordHash);
    if (!valid) {
      return reply.status(401).send({ error: 'Invalid email or password' });
    }

    if (user.status !== 'active') {
      return reply.status(403).send({ error: 'Account is suspended or inactive' });
    }

    const accessToken = signAccessToken({ sub: user.id, role: user.role, email: user.email });
    const refreshToken = signRefreshToken(user.id);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    reply.setCookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/v1/auth',
      maxAge: 30 * 24 * 60 * 60,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
        country: user.country,
        timezone: user.timezone,
        emailVerified: user.emailVerified,
      },
      accessToken,
    };
  });

  app.post('/refresh', async (request, reply) => {
    const token = request.cookies.refresh_token;
    if (!token) {
      return reply.status(401).send({ error: 'No refresh token' });
    }

    try {
      const payload = verifyRefreshToken(token);
      const stored = await prisma.refreshToken.findUnique({
        where: { tokenHash: hashToken(token) },
        include: { user: true },
      });

      if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
        return reply.status(401).send({ error: 'Refresh token expired or revoked' });
      }

      const accessToken = signAccessToken({
        sub: stored.user.id,
        role: stored.user.role,
        email: stored.user.email,
      });

      return { accessToken };
    } catch {
      return reply.status(401).send({ error: 'Invalid refresh token' });
    }
  });

  app.post('/logout', async (request, reply) => {
    const token = request.cookies.refresh_token;
    if (token) {
      await prisma.refreshToken.updateMany({
        where: { tokenHash: hashToken(token) },
        data: { revokedAt: new Date() },
      });
    }
    reply.clearCookie('refresh_token', { path: '/api/v1/auth' });
    return { ok: true };
  });

  app.get('/me', { preHandler: [authenticate] }, async (request) => {
    const user = await prisma.user.findUnique({
      where: { id: request.user!.sub },
      select: {
        id: true,
        email: true,
        role: true,
        fullName: true,
        phoneWhatsapp: true,
        country: true,
        timezone: true,
        emailVerified: true,
        status: true,
      },
    });
    return { user };
  });
}
