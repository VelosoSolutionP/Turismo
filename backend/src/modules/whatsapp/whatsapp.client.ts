import { env } from '../../config/env.js';

/** Porta de saída para envio de mensagens no WhatsApp. */
export interface WhatsappSender {
  sendText(toPhone: string, body: string): Promise<void>;
}

/** WhatsApp Cloud API (Meta). */
class CloudApiSender implements WhatsappSender {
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

/** Fallback de desenvolvimento: só registra no log. */
class LogSender implements WhatsappSender {
  async sendText(toPhone: string, body: string): Promise<void> {
    console.info(`[whatsapp:dev] -> ${toPhone}: ${body}`);
  }
}

export const whatsapp: WhatsappSender =
  env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID
    ? new CloudApiSender(env.WHATSAPP_TOKEN, env.WHATSAPP_PHONE_NUMBER_ID, env.WHATSAPP_API_VERSION)
    : new LogSender();

/** Notificação "fire and forget": falha no WhatsApp nunca derruba a operação principal. */
export function notify(toPhone: string | null | undefined, body: string): void {
  if (!toPhone) return;
  whatsapp.sendText(toPhone, body).catch((err) => console.error('[whatsapp] falha ao enviar', err));
}
