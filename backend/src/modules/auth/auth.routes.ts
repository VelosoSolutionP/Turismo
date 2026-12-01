import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { prisma } from '../../infra/database.js';
import { AuthService } from './auth.service.js';
import { loginBody, registerBody, updateProfileBody } from './auth.schemas.js';

export const authRoutes: FastifyPluginAsyncZod = async (app) => {
  const service = new AuthService(prisma);

  app.post('/auth/register', { schema: { body: registerBody } }, async (req, reply) => {
    const user = await service.register(req.body);
    const token = app.jwt.sign({ sub: user.id, role: user.role });
    return reply.status(201).send({ token, user });
  });

  app.post('/auth/login', { schema: { body: loginBody } }, async (req) => {
    const { id, role } = await service.login(req.body.email, req.body.password);
    return { token: app.jwt.sign({ sub: id, role }), user: await service.me(id) };
  });

  app.get('/me', { onRequest: [app.authenticate] }, async (req) => service.me(req.user.sub));

  app.patch('/me', { onRequest: [app.authenticate], schema: { body: updateProfileBody } }, async (req) =>
    service.updateProfile(req.user.sub, req.body),
  );
};
