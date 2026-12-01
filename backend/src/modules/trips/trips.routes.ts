import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { prisma } from '../../infra/database.js';
import { invalidate } from '../../infra/redis.js';
import { TripsService } from './trips.service.js';
import { createTripBody, listTripsQuery, tripIdParams, updateTripBody } from './trips.schemas.js';

export const tripsRoutes: FastifyPluginAsyncZod = async (app) => {
  const service = new TripsService(prisma);

  app.get('/trips', { schema: { querystring: listTripsQuery } }, async (req) => service.listPublished(req.query));

  app.get('/trips/:id', { schema: { params: tripIdParams } }, async (req) => service.findById(req.params.id));

  app.get('/admin/trips', { onRequest: [app.requireAdmin] }, async () => service.listAll());

  app.post('/admin/trips', { onRequest: [app.requireAdmin], schema: { body: createTripBody } }, async (req, reply) => {
    const trip = await service.create(req.body, req.user.sub);
    await invalidate('bi:*');
    return reply.status(201).send(trip);
  });

  app.patch(
    '/admin/trips/:id',
    { onRequest: [app.requireAdmin], schema: { params: tripIdParams, body: updateTripBody } },
    async (req) => {
      const trip = await service.update(req.params.id, req.body);
      await invalidate('bi:*');
      return trip;
    },
  );
};
