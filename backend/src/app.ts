import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from 'fastify-type-provider-zod';
import { env } from './config/env.js';
import { prisma } from './infra/database.js';
import { redis } from './infra/redis.js';
import { authPlugin } from './shared/auth.js';
import { errorHandler } from './shared/error-handler.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { tripsRoutes } from './modules/trips/trips.routes.js';
import { bookingsRoutes } from './modules/bookings/bookings.routes.js';
import { invitesRoutes } from './modules/invites/invites.routes.js';
import { romanceRoutes } from './modules/romance/romance.routes.js';
import { chatRoutes } from './modules/chat/chat.routes.js';
import { biRoutes } from './modules/bi/bi.routes.js';
import { whatsappRoutes } from './modules/whatsapp/whatsapp.routes.js';

export async function buildApp() {
  const app = Fastify({
    logger: { level: env.NODE_ENV === 'production' ? 'info' : 'debug' },
    trustProxy: true,
  }).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  app.setErrorHandler(errorHandler);

  await app.register(helmet);
  await app.register(cors, { origin: env.CORS_ORIGIN.split(','), credentials: true });
  await app.register(authPlugin);

  app.get('/health', async () => {
    await Promise.all([prisma.$queryRaw`SELECT 1`, redis.ping()]);
    return { status: 'ok' };
  });

  for (const routes of [authRoutes, tripsRoutes, bookingsRoutes, invitesRoutes, romanceRoutes, chatRoutes, biRoutes, whatsappRoutes]) {
    await app.register(routes);
  }

  return app;
}
