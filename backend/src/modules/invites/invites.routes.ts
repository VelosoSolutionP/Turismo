import { z } from 'zod';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { prisma } from '../../infra/database.js';
import { invalidate } from '../../infra/redis.js';
import { InvitesService } from './invites.service.js';

const tokenParams = z.object({ token: z.string().min(16).max(64) });

export const invitesRoutes: FastifyPluginAsyncZod = async (app) => {
  const service = new InvitesService(prisma);

  app.post(
    '/trips/:id/invites',
    {
      onRequest: [app.authenticate],
      schema: {
        params: z.object({ id: z.uuid() }),
        body: z.object({ phone: z.string().regex(/^\d{12,13}$/, 'Use DDI+DDD+número, só dígitos') }),
      },
    },
    async (req, reply) => {
      const invite = await service.create(req.user.sub, req.params.id, req.body.phone);
      await invalidate('bi:*');
      return reply.status(201).send(invite);
    },
  );

  app.get('/me/invites', { onRequest: [app.authenticate] }, async (req) => service.listMine(req.user.sub));

  app.get('/invites/:token', { schema: { params: tokenParams } }, async (req) => service.findByToken(req.params.token));

  app.post('/invites/:token/accept', { onRequest: [app.authenticate], schema: { params: tokenParams } }, async (req) => {
    const result = await service.accept(req.params.token);
    await invalidate('bi:*');
    return result;
  });
};
