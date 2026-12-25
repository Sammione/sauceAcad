import { prisma } from '../lib/prisma';

export interface NotificationPayload {
  userId?: string;
  recipient: string;
  template: string;
  subject?: string;
  html?: string;
  text: string;
}

export async function sendEmail(payload: NotificationPayload) {
  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || 'Sauce Acad <hello@sauceacad.com>';

  if (!resendKey) {
    console.log(`[EMAIL DEV CONSOLE] To: ${payload.recipient} | Subject: ${payload.subject}`);
    console.log(payload.text);
    await prisma.notificationLog.create({
      data: {
        userId: payload.userId,
        channel: 'email',
        template: payload.template,
        recipient: payload.recipient,
        status: 'console',
      },
    });
    return;
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [payload.recipient],
        subject: payload.subject || 'Sauce Acad Notification',
        html: payload.html || `<p>${payload.text}</p>`,
      }),
    });
    const data = await res.json();
    await prisma.notificationLog.create({
      data: {
        userId: payload.userId,
        channel: 'email',
        template: payload.template,
        recipient: payload.recipient,
        status: res.ok ? 'sent' : 'failed',
        providerRef: data.id,
        error: res.ok ? null : JSON.stringify(data),
      },
    });
  } catch (err: unknown) {
    await prisma.notificationLog.create({
      data: {
        userId: payload.userId,
        channel: 'email',
        template: payload.template,
        recipient: payload.recipient,
        status: 'failed',
        error: err instanceof Error ? err.message : 'Unknown error',
      },
    });
  }
}

export async function sendWhatsApp(payload: NotificationPayload) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneId) {
    console.log(`[WHATSAPP DEV CONSOLE] To: ${payload.recipient} | Template: ${payload.template}`);
    console.log(payload.text);
    await prisma.notificationLog.create({
      data: {
        userId: payload.userId,
        channel: 'whatsapp',
        template: payload.template,
        recipient: payload.recipient,
        status: 'console',
      },
    });
    return;
  }

  try {
    const res = await fetch(`https://graph.facebook.com/v20.0/${phoneId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: payload.recipient.replace(/[^0-9]/g, ''),
        type: 'text',
        text: { body: payload.text },
      }),
    });
    const data = await res.json();
    await prisma.notificationLog.create({
      data: {
        userId: payload.userId,
        channel: 'whatsapp',
        template: payload.template,
        recipient: payload.recipient,
        status: res.ok ? 'sent' : 'failed',
        providerRef: data.messages?.[0]?.id,
        error: res.ok ? null : JSON.stringify(data),
      },
    });
  } catch (err: unknown) {
    await prisma.notificationLog.create({
      data: {
        userId: payload.userId,
        channel: 'whatsapp',
        template: payload.template,
        recipient: payload.recipient,
        status: 'failed',
        error: err instanceof Error ? err.message : 'Unknown error',
      },
    });
  }
}
