import type { Database } from '../../infra/database.js';
import { env } from '../../config/env.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { WhatsappSender } from './whatsapp.client.js';
import type { IncomingMessage } from './whatsapp.parsers.js';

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

  /** Processa mensagens recebidas (qualquer provedor). Idempotente: o provedor pode reenviar o evento. */
  async handleIncoming(messages: IncomingMessage[]): Promise<void> {
    for (const msg of messages) {
      const inserted = await this.db.whatsappEvent.createMany({
        data: [{ externalId: msg.externalId, fromPhone: msg.fromPhone, body: msg.text, payload: msg.raw as Prisma.InputJsonValue }],
        skipDuplicates: true,
      });
      if (inserted.count === 0) continue; // já processado

      await this.sender.sendText(msg.fromPhone, await this.replyFor(msg.text ?? ''));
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
