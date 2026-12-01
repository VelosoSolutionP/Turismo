import { createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { env } from '../../config/env.js';
import { prisma } from '../../infra/database.js';
import { ForbiddenError } from '../../shared/errors.js';
import { whatsapp } from './whatsapp.client.js';
import { WhatsappService, type WhatsappWebhookPayload } from './whatsapp.service.js';

function validSignature(rawBody: string, header: string | undefined): boolean {
  if (!env.WHATSAPP_APP_SECRET) return env.NODE_ENV !== 'production'; // em dev aceita sem assinatura
  if (!header?.startsWith('sha256=')) return false;
  const expected = Buffer.from(`sha256=${createHmac('sha256', env.WHATSAPP_APP_SECRET).update(rawBody).digest('hex')}`);
  const received = Buffer.from(header);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

/** Webhook da WhatsApp Cloud API: verificação (GET) e recebimento de mensagens (POST). */
export const whatsappRoutes: FastifyPluginAsyncZod = async (app) => {
  const service = new WhatsappService(prisma, whatsapp);

  // Neste plugin o corpo chega cru: precisamos dele intacto para validar a assinatura HMAC.
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (_req, body, done) => done(null, body));

  app.get(
    '/webhooks/whatsapp',
    {
      schema: {
        querystring: z.object({
          'hub.mode': z.string().optional(),
          'hub.verify_token': z.string().optional(),
          'hub.challenge': z.string().optional(),
        }),
      },
    },
    async (req, reply) => {
      const q = req.query;
      if (q['hub.mode'] === 'subscribe' && env.WHATSAPP_VERIFY_TOKEN && q['hub.verify_token'] === env.WHATSAPP_VERIFY_TOKEN) {
        return reply.type('text/plain').send(q['hub.challenge'] ?? '');
      }
      throw new ForbiddenError('Token de verificação inválido');
    },
  );

  app.post('/webhooks/whatsapp', async (req, reply) => {
    const raw = req.body as string;
    if (!validSignature(raw, req.headers['x-hub-signature-256'] as string | undefined)) {
      throw new ForbiddenError('Assinatura inválida');
    }
    // Responde 200 rápido (exigência da Meta) e processa em seguida.
    reply.status(200).send({ received: true });
    service.handleWebhook(JSON.parse(raw) as WhatsappWebhookPayload).catch((err) => req.log.error(err, 'whatsapp webhook'));
  });
};
