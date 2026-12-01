import { createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { env } from '../../config/env.js';
import { prisma } from '../../infra/database.js';
import { AppError, ForbiddenError } from '../../shared/errors.js';
import { EvolutionApi } from './evolution.api.js';
import { whatsapp } from './whatsapp.client.js';
import { parseEvolution, parseMeta, type EvolutionWebhookPayload, type MetaWebhookPayload } from './whatsapp.parsers.js';
import { WhatsappService } from './whatsapp.service.js';

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

function validMetaSignature(rawBody: string, header: string | undefined): boolean {
  if (!env.WHATSAPP_APP_SECRET) return env.NODE_ENV !== 'production'; // em dev aceita sem assinatura
  if (!header?.startsWith('sha256=')) return false;
  return safeEqual(`sha256=${createHmac('sha256', env.WHATSAPP_APP_SECRET).update(rawBody).digest('hex')}`, header);
}

export const whatsappRoutes: FastifyPluginAsyncZod = async (app) => {
  const service = new WhatsappService(prisma, whatsapp);
  const evolution = EvolutionApi.fromEnv();

  // Neste plugin o corpo chega cru: a Meta exige validar a assinatura HMAC sobre os bytes originais.
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (_req, body, done) => done(null, body));

  /** Responde 200 na hora (os provedores reenviam se demorar) e processa em seguida. */
  const ackAndProcess = (reply: { status: (n: number) => { send: (b: unknown) => unknown } }, run: () => Promise<void>, log: (e: unknown) => void) => {
    reply.status(200).send({ received: true });
    run().catch(log);
  };

  /* ---------- Evolution API ---------- */
  app.post(
    '/webhooks/evolution',
    { schema: { querystring: z.object({ k: z.string().optional() }) } },
    async (req, reply) => {
      if (!env.EVOLUTION_WEBHOOK_SECRET || !safeEqual(req.query.k ?? '', env.EVOLUTION_WEBHOOK_SECRET)) {
        throw new ForbiddenError('Segredo do webhook inválido');
      }
      const payload = JSON.parse(req.body as string) as EvolutionWebhookPayload;
      ackAndProcess(reply, () => service.handleIncoming(parseEvolution(payload, env.EVOLUTION_INSTANCE)), (e) => req.log.error(e, 'evolution webhook'));
    },
  );

  /* ---------- Meta Cloud API ---------- */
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
    if (!validMetaSignature(raw, req.headers['x-hub-signature-256'] as string | undefined)) {
      throw new ForbiddenError('Assinatura inválida');
    }
    ackAndProcess(reply, () => service.handleIncoming(parseMeta(JSON.parse(raw) as MetaWebhookPayload)), (e) => req.log.error(e, 'meta webhook'));
  });

  /* ---------- Conexão do número (admin) ---------- */
  const requireEvolution = () => {
    if (!evolution) throw new AppError('Evolution não configurada no servidor (EVOLUTION_URL / EVOLUTION_KEY)', 503, 'EVOLUTION_OFF');
    return evolution;
  };
  const webhookUrl = () => `${env.EVOLUTION_WEBHOOK_URL ?? `http://localhost:${env.PORT}/webhooks/evolution`}?k=${encodeURIComponent(env.EVOLUTION_WEBHOOK_SECRET ?? '')}`;
  const toDataUri = (b64: string | null) => (b64 ? (b64.startsWith('data:image/') ? b64 : `data:image/png;base64,${b64}`) : null);

  app.get('/admin/whatsapp/status', { onRequest: [app.requireAdmin] }, async () => ({
    provider: whatsapp.provider,
    instance: env.EVOLUTION_INSTANCE,
    state: evolution ? await evolution.state() : 'not_configured',
  }));

  /**
   * Conecta o número da agência: cria a instância e devolve o QR.
   * Nunca chama /instance/connect depois do create — abriria uma 2ª sessão ("conflict: replaced").
   */
  app.post('/admin/whatsapp/connect', { onRequest: [app.requireAdmin] }, async () => {
    const api = requireEvolution();
    if (!env.EVOLUTION_WEBHOOK_SECRET) throw new AppError('Defina EVOLUTION_WEBHOOK_SECRET', 503, 'EVOLUTION_OFF');

    let state = await api.state();
    if (state === 'open') {
      await api.setWebhook(webhookUrl());
      return { state, qr: null };
    }
    if (state !== 'not_found') {
      await api.logout();
      await api.remove();
    }
    const qr = await api.create();
    await api.setWebhook(webhookUrl());
    state = await api.state();
    return { state, qr: toDataUri(qr) };
  });

  app.post('/admin/whatsapp/disconnect', { onRequest: [app.requireAdmin] }, async () => {
    const api = requireEvolution();
    await api.logout();
    await api.remove();
    return { state: 'not_found' };
  });

  app.post(
    '/admin/whatsapp/test',
    { onRequest: [app.requireAdmin], schema: { body: z.object({ phone: z.string().regex(/^\d{12,13}$/) }) } },
    async (req) => {
      await whatsapp.sendText(req.body.phone, 'Turimo: teste de envio pelo painel ✅');
      return { sent: true, provider: whatsapp.provider };
    },
  );
};
