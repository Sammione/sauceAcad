import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import rateLimit from '@fastify/rate-limit';
import { authRoutes } from './routes/auth';
import { publicRoutes } from './routes/public';
import { adminRoutes } from './routes/admin';
import { tutorRoutes } from './routes/tutor';
import { parentRoutes } from './routes/parent';
import { webhookRoutes } from './routes/webhooks';
import { messagingRoutes } from './routes/messaging';
import { ZodError } from 'zod';

// Money is stored as BigInt (kobo / pence). JSON.stringify can't handle BigInt,
// so serialise it as a plain number everywhere (values are far below 2^53).
(BigInt.prototype as unknown as { toJSON: () => number }).toJSON = function (this: bigint) {
  return Number(this);
};

const app = Fastify({
  logger: true,
});

app.setErrorHandler((error, request, reply) => {
  if (error instanceof ZodError) {
    const first = error.issues[0];
    const field = first?.path.join('.');
    return reply.status(400).send({
      error: field ? `${field}: ${first.message}` : first?.message || 'Invalid request',
      issues: error.issues,
    });
  }
  // Prisma "record not found" on update/delete
  if ((error as { code?: string }).code === 'P2025') {
    return reply.status(404).send({ error: 'Record not found' });
  }
  const err = error as { statusCode?: number; message?: string };
  const status = err.statusCode && err.statusCode < 500 ? err.statusCode : 500;
  if (status >= 500) request.log.error(error);
  return reply
    .status(status)
    .send({ error: status >= 500 ? 'Something went wrong on our side' : err.message });
});

async function start() {
  await app.register(cors, {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  });

  await app.register(cookie);

  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  app.get('/health', async () => {
    return { status: 'ok', service: 'sauce-acad-api', timestamp: new Date().toISOString() };
  });

  await app.register(authRoutes, { prefix: '/api/v1/auth' });
  await app.register(publicRoutes, { prefix: '/api/v1/public' });
  await app.register(adminRoutes, { prefix: '/api/v1/admin' });
  await app.register(tutorRoutes, { prefix: '/api/v1/tutor' });
  await app.register(parentRoutes, { prefix: '/api/v1/parent' });
  await app.register(webhookRoutes, { prefix: '/api/v1/webhooks' });
  await app.register(messagingRoutes, { prefix: '/api/v1/messaging' });

  const port = Number(process.env.PORT || 4000);
  await app.listen({ port, host: '0.0.0.0' });
}

start().catch((err) => {
  app.log.error(err);
  process.exit(1);
});
