import { env } from '../../config/env.js';
import { EvolutionApi } from './evolution.api.js';

/** Porta de saída para envio de mensagens no WhatsApp. */
export interface WhatsappSender {
  readonly provider: 'evolution' | 'meta' | 'log';
  sendText(toPhone: string, body: string): Promise<void>;
}

/** Evolution API (não oficial, via QR). */
class EvolutionSender implements WhatsappSender {
  readonly provider = 'evolution' as const;
  constructor(private readonly api: EvolutionApi) {}
  sendText(toPhone: string, body: string) {
    return this.api.sendText(toPhone, body);
  }
}

/** WhatsApp Cloud API (Meta, oficial). */
class CloudApiSender implements WhatsappSender {
  readonly provider = 'meta' as const;
  constructor(
    private readonly token: string,
    private readonly phoneNumberId: string,
    private readonly apiVersion: string,
  ) {}

  async sendText(toPhone: string, body: string): Promise<void> {
    const res = await fetch(`https://graph.facebook.com/${this.apiVersion}/${this.phoneNumberId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ messaging_product: 'whatsapp', to: toPhone, type: 'text', text: { body } }),
    });
    if (!res.ok) throw new Error(`WhatsApp API ${res.status}: ${await res.text()}`);
  }
}

/** Fallback: só registra no log. */
class LogSender implements WhatsappSender {
  readonly provider = 'log' as const;
  async sendText(toPhone: string, body: string): Promise<void> {
    console.info(`[whatsapp:log] -> ${toPhone}: ${body}`);
  }
}

function createSender(): WhatsappSender {
  if (env.WHATSAPP_PROVIDER === 'evolution') {
    const api = EvolutionApi.fromEnv();
    if (api) return new EvolutionSender(api);
    console.warn('[whatsapp] WHATSAPP_PROVIDER=evolution sem EVOLUTION_URL/EVOLUTION_KEY — usando log');
  }
  if (env.WHATSAPP_PROVIDER === 'meta' && env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID) {
    return new CloudApiSender(env.WHATSAPP_TOKEN, env.WHATSAPP_PHONE_NUMBER_ID, env.WHATSAPP_API_VERSION);
  }
  return new LogSender();
}

export const whatsapp: WhatsappSender = createSender();

/** Notificação "fire and forget": falha no WhatsApp nunca derruba a operação principal. */
export function notify(toPhone: string | null | undefined, body: string): void {
  if (!toPhone) return;
  whatsapp.sendText(toPhone, body).catch((err) => console.error(`[whatsapp] falha ao enviar para ••••${toPhone.slice(-4)}:`, (err as Error).message));
}
