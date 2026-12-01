import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(3333),
  HOST: z.string().default('0.0.0.0'),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET precisa de pelo menos 32 caracteres'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  CORS_ORIGIN: z.string().default('http://localhost:3020'),
  FRONTEND_URL: z.string().url().default('http://localhost:3020'),

  // Canal de WhatsApp: evolution (não oficial, QR), meta (Cloud API oficial) ou log (só registra).
  WHATSAPP_PROVIDER: z.enum(['evolution', 'meta', 'log']).default('log'),

  // Evolution API v2
  EVOLUTION_URL: z.string().url().optional(),
  EVOLUTION_KEY: z.string().optional(),
  EVOLUTION_INSTANCE: z.string().regex(/^[a-z0-9-]{3,40}$/).default('turimo'),
  /** Segredo que a Evolution manda na URL do webhook (?k=). */
  EVOLUTION_WEBHOOK_SECRET: z.string().min(16).optional(),
  /** URL deste backend vista DE DENTRO do container da Evolution. */
  EVOLUTION_WEBHOOK_URL: z.string().url().optional(),

  // WhatsApp Cloud API (Meta)
  WHATSAPP_TOKEN: z.string().optional(),
  WHATSAPP_PHONE_NUMBER_ID: z.string().optional(),
  WHATSAPP_VERIFY_TOKEN: z.string().optional(),
  WHATSAPP_APP_SECRET: z.string().optional(),
  WHATSAPP_API_VERSION: z.string().default('v21.0'),
});

export type Env = z.infer<typeof envSchema>;

export const env: Env = envSchema.parse(process.env);
