import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate } from '../lib/permissions';
import { maskContactDetails } from '../services/masking';

async function canAccessConversation(id: string, user: { sub: string; role: string }) {
  if (user.role === 'admin') return true;
  const convo = await prisma.conversation.findUnique({
    where: { id },
    include: { tutor: { select: { userId: true } } },
  });
  if (!convo) return false;
  return convo.parentId === user.sub || convo.tutor?.userId === user.sub;
}

export async function messagingRoutes(app: FastifyInstance) {
  app.addHook('preHandler', authenticate);

  app.get('/conversations', async (request) => {
    const { sub, role } = request.user!;

    const where =
      role === 'admin'
        ? {}
        : role === 'parent'
          ? { parentId: sub }
          : { tutor: { userId: sub } };

    const conversations = await prisma.conversation.findMany({
      where,
      include: {
        parent: { select: { fullName: true } },
        tutor: { include: { user: { select: { fullName: true } } } },
        student: { select: { firstName: true } },
        messages: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const isAdmin = role === 'admin';
    return {
      conversations: conversations.map((c) => ({
        ...c,
        messages: c.messages.map((m) => ({
          id: m.id,
          senderId: m.senderId,
          createdAt: m.createdAt,
          flagged: m.flagged,
          maskedBody: m.maskedBody,
          body: isAdmin ? m.body : m.maskedBody,
        })),
      })),
    };
  });

  app.get('/conversations/:id/messages', async (request, reply) => {
    const { id } = request.params as { id: string };
    if (!(await canAccessConversation(id, request.user!))) {
      return reply.status(404).send({ error: 'Conversation not found' });
    }
    const messages = await prisma.message.findMany({
      where: { conversationId: id },
      include: { sender: { select: { id: true, fullName: true, role: true } } },
      orderBy: { createdAt: 'asc' },
    });

    const isAdmin = request.user!.role === 'admin';
    return {
      messages: messages.map((m) => ({
        id: m.id,
        sender: m.sender,
        body: isAdmin ? m.body : m.maskedBody,
        flagged: m.flagged,
        createdAt: m.createdAt,
      })),
    };
  });

  app.post('/conversations/:id/messages', async (request, reply) => {
    const { id } = request.params as { id: string };
    const { body } = z.object({ body: z.string().min(1).max(2000) }).parse(request.body);
    if (!(await canAccessConversation(id, request.user!))) {
      return reply.status(404).send({ error: 'Conversation not found' });
    }

    const { maskedBody, flagged } = maskContactDetails(body);

    const message = await prisma.message.create({
      data: {
        conversationId: id,
        senderId: request.user!.sub,
        body,
        maskedBody,
        flagged,
      },
      include: { sender: { select: { id: true, fullName: true, role: true } } },
    });

    await prisma.conversation.update({
      where: { id },
      data: { updatedAt: new Date() },
    });

    return reply.status(201).send({
      message: {
        id: message.id,
        sender: message.sender,
        body: message.maskedBody,
        flagged: message.flagged,
        createdAt: message.createdAt,
      },
    });
  });
}
