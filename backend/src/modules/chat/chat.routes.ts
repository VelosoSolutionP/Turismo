import { z } from 'zod';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { prisma } from '../../infra/database.js';
import { realtime } from '../../infra/realtime.js';
import { ChatService } from './chat.service.js';

const params = z.object({ id: z.uuid() });

export const chatRoutes: FastifyPluginAsyncZod = async (app) => {
  const service = new ChatService(prisma, realtime);
  app.addHook('onRequest', app.authenticate);

  app.get('/me/conversations', async (req) => service.listForUser(req.user.sub));

  app.get(
    '/conversations/:id/messages',
    {
      schema: {
        params,
        querystring: z.object({ cursor: z.uuid().optional(), limit: z.coerce.number().int().min(1).max(100).default(50) }),
      },
    },
    async (req) => service.history(req.user.sub, req.params.id, req.query.cursor, req.query.limit),
  );

  // Fallback REST; o caminho principal é o evento "chat:send" no Socket.IO.
  app.post(
    '/conversations/:id/messages',
    { schema: { params, body: z.object({ body: z.string() }) } },
    async (req, reply) => reply.status(201).send(await service.send(req.user.sub, req.params.id, req.body.body)),
  );
};
