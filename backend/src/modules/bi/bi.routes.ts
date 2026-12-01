import { z } from 'zod';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { prisma } from '../../infra/database.js';
import { BiService } from './bi.service.js';

const DAY = 86_400_000;

export const biRoutes: FastifyPluginAsyncZod = async (app) => {
  const service = new BiService(prisma);

  app.get(
    '/admin/bi/overview',
    {
      onRequest: [app.requireAdmin],
      schema: { querystring: z.object({ from: z.coerce.date().optional(), to: z.coerce.date().optional() }) },
    },
    async (req) => {
      const to = req.query.to ?? new Date(Math.ceil(Date.now() / DAY) * DAY); // fim do dia (UTC) -> chave de cache estável
      const from = req.query.from ?? new Date(to.getTime() - 365 * DAY);
      return service.overview({ from, to });
    },
  );
};
