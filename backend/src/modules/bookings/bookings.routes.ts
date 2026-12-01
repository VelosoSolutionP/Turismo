import { z } from 'zod';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { prisma } from '../../infra/database.js';
import { realtime } from '../../infra/realtime.js';
import { BookingsService } from './bookings.service.js';

const idParams = z.object({ id: z.uuid() });

export const bookingsRoutes: FastifyPluginAsyncZod = async (app) => {
  const service = new BookingsService(prisma, realtime);

  app.post('/trips/:id/bookings', { onRequest: [app.authenticate], schema: { params: idParams } }, async (req, reply) =>
    reply.status(201).send(await service.request(req.user.sub, req.params.id)),
  );

  app.get('/me/bookings', { onRequest: [app.authenticate] }, async (req) => service.listMine(req.user.sub));

  app.post('/bookings/:id/cancel', { onRequest: [app.authenticate], schema: { params: idParams } }, async (req) =>
    service.cancel(req.params.id, { id: req.user.sub, isAdmin: req.user.role === 'ADMIN' }),
  );

  app.get(
    '/admin/bookings',
    {
      onRequest: [app.requireAdmin],
      schema: { querystring: z.object({ status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED']).optional() }) },
    },
    async (req) => service.listAll(req.query.status),
  );

  app.post('/admin/bookings/:id/confirm', { onRequest: [app.requireAdmin], schema: { params: idParams } }, async (req) =>
    service.confirm(req.params.id),
  );
};
