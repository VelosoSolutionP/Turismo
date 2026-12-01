import { z } from 'zod';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { prisma } from '../../infra/database.js';
import { realtime } from '../../infra/realtime.js';
import { RomanceService } from './romance.service.js';

const tripParams = z.object({ id: z.uuid() });

export const romanceRoutes: FastifyPluginAsyncZod = async (app) => {
  const service = new RomanceService(prisma, realtime);
  app.addHook('onRequest', app.authenticate);

  app.get('/trips/:id/cupid/candidates', { schema: { params: tripParams } }, async (req) =>
    service.candidates(req.user.sub, req.params.id),
  );

  app.post('/trips/:id/cupid/likes', { schema: { params: tripParams, body: z.object({ toId: z.uuid() }) } }, async (req) =>
    service.like(req.user.sub, req.params.id, req.body.toId),
  );

  app.get('/me/matches', async (req) => service.myMatches(req.user.sub));
};
