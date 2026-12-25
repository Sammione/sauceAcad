import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';
import { paymentProvider } from '../services/payment';
import { grantPackageCredits } from '../services/credits';

export async function webhookRoutes(app: FastifyInstance) {
  app.post('/flutterwave', async (request, reply) => {
    const verifHash = request.headers['verif-hash'] as string | undefined;
    if (!paymentProvider.verifyWebhookSignature(verifHash)) {
      return reply.status(401).send({ error: 'Invalid webhook signature' });
    }

    const payload = request.body as {
      event?: string;
      data?: {
        tx_ref?: string;
        status?: string;
        meta?: { studentId?: string; packageId?: string };
      };
    };

    const txRef = payload.data?.tx_ref;
    if (!txRef || payload.data?.status !== 'successful') {
      return { received: true };
    }

    const payment = await prisma.payment.findUnique({ where: { providerRef: txRef } });
    if (!payment) {
      return reply.status(404).send({ error: 'Payment not found' });
    }

    // Idempotency guard
    if (payment.status === 'succeeded') {
      return { received: true, alreadyProcessed: true };
    }

    const studentId = payload.data?.meta?.studentId;
    const packageId = payload.data?.meta?.packageId;

    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: 'succeeded', rawWebhook: payload as object },
    });

    if (studentId && packageId) {
      const pkg = await prisma.package.findUnique({ where: { id: packageId } });
      if (pkg) {
        const now = new Date();
        const periodEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

        const subscription = await prisma.subscription.create({
          data: {
            studentId,
            packageId: pkg.id,
            currency: payment.currency,
            status: 'active',
            currentPeriodStart: now,
            currentPeriodEnd: periodEnd,
          },
        });

        await grantPackageCredits({
          studentId,
          subscriptionId: subscription.id,
          lessonsCount: pkg.lessonsPerMonth,
          expiresAt: periodEnd,
        });
      }
    }

    await prisma.invoice.create({
      data: {
        paymentId: payment.id,
        invoiceNumber: `INV-${Date.now()}`,
      },
    });

    return { received: true };
  });
}
