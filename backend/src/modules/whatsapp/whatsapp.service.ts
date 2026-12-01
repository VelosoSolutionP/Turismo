import type { Database } from '../../infra/database.js';
import { env } from '../../config/env.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { WhatsappSender } from './whatsapp.client.js';

/** Formato (resumido) do payload de webhook da WhatsApp Cloud API. */
export interface WhatsappWebhookPayload {
  entry?: { changes?: { value?: { messages?: { id: string; from: string; type: string; text?: { body: string } }[] } }[] }[];
}

const SEASON_LABEL: Record<string, string> = {
  LONG_HOLIDAY: 'Feriado prolongado',
  VACATION: 'Férias',
  YEAR_END: 'Fim de ano',
};

export class WhatsappService {
  constructor(
    private readonly db: Database,
    private readonly sender: WhatsappSender,
  ) {}

  /** Processa mensagens recebidas. Idempotente: a Meta pode reenviar o mesmo evento. */
  async handleWebhook(payload: WhatsappWebhookPayload): Promise<void> {
    const messages = payload.entry?.flatMap((e) => e.changes?.flatMap((c) => c.value?.messages ?? []) ?? []) ?? [];

    for (const msg of messages) {
      const text = msg.type === 'text' ? (msg.text?.body ?? '') : null;
      const inserted = await this.db.whatsappEvent.createMany({
        data: [{ externalId: msg.id, fromPhone: msg.from, body: text, payload: msg as unknown as Prisma.InputJsonValue }],
        skipDuplicates: true,
      });
      if (inserted.count === 0) continue; // já processado

      await this.sender.sendText(msg.from, await this.replyFor(text ?? ''));
    }
  }

  /** Atendimento automático simples: lista viagens abertas; o resto vai para a equipe. */
  private async replyFor(text: string): Promise<string> {
    if (/viage|pacote|excurs|feriado|f[ée]rias|r[ée]veillon|fim de ano/i.test(text)) {
      const trips = await this.db.trip.findMany({
        where: { status: 'PUBLISHED', startDate: { gte: new Date() } },
        orderBy: { startDate: 'asc' },
        take: 5,
        select: { title: true, season: true, startDate: true, price: true, capacity: true, seatsTaken: true },
      });
      if (!trips.length) return 'No momento não temos viagens abertas. Em breve teremos novidades!';
      const lines = trips.map(
        (t) =>
          `• ${t.title} (${SEASON_LABEL[t.season]}) — ${t.startDate.toLocaleDateString('pt-BR', { timeZone: 'UTC' })} — ` +
          `R$ ${Number(t.price).toFixed(2)} — ${t.capacity - t.seatsTaken} vagas`,
      );
      return `Próximas viagens Turimo:\n${lines.join('\n')}\n\nReserve em ${env.FRONTEND_URL}`;
    }
    return 'Olá! Aqui é a Turimo. Digite *viagens* para ver os próximos pacotes, ou aguarde que nossa equipe já te responde.';
  }
}
