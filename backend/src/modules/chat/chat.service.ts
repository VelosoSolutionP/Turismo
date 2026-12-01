import type { Database } from '../../infra/database.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { RealtimePublisher } from '../../infra/realtime.js';
import { AppError, ForbiddenError, NotFoundError } from '../../shared/errors.js';
import { canSendMessage } from './chat.policy.js';

type Tx = Prisma.TransactionClient;

const MAX_BODY = 2000;

export class ChatService {
  constructor(
    private readonly db: Database,
    private readonly realtime: RealtimePublisher,
  ) {}

  /** Garante o chat de GRUPO da viagem (único por viagem — índice parcial no banco). */
  static async ensureGroupConversation(tx: Tx, tripId: string): Promise<string> {
    const existing = await tx.conversation.findFirst({ where: { tripId, type: 'GROUP' }, select: { id: true } });
    if (existing) return existing.id;
    const created = await tx.conversation.create({ data: { tripId, type: 'GROUP' }, select: { id: true } });
    return created.id;
  }

  async conversationIdsOf(userId: string): Promise<string[]> {
    const rows = await this.db.conversationMember.findMany({ where: { userId }, select: { conversationId: true } });
    return rows.map((r) => r.conversationId);
  }

  async listForUser(userId: string) {
    const memberships = await this.db.conversationMember.findMany({
      where: { userId },
      select: {
        lastReadAt: true,
        conversation: {
          select: {
            id: true,
            type: true,
            trip: { select: { id: true, title: true, startDate: true } },
            members: { where: { userId: { not: userId } }, select: { user: { select: { id: true, name: true } } } },
            messages: { orderBy: { id: 'desc' }, take: 1, select: { body: true, createdAt: true, senderId: true } },
          },
        },
      },
    });
    return memberships.map(({ conversation: c, lastReadAt }) => ({
      id: c.id,
      type: c.type,
      trip: c.trip,
      // no ROMANCE mostramos quem é o par; no GROUP o título é a viagem
      partner: c.type === 'ROMANCE' ? (c.members[0]?.user ?? null) : null,
      lastMessage: c.messages[0] ?? null,
      lastReadAt,
    }));
  }

  private async assertMember(userId: string, conversationId: string) {
    const member = await this.db.conversationMember.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
      select: { userId: true },
    });
    if (!member) throw new ForbiddenError('Você não participa desta conversa');
  }

  /** Histórico paginado por cursor (UUIDv7 = ordem cronológica). */
  async history(userId: string, conversationId: string, cursor?: string, limit = 50) {
    await this.assertMember(userId, conversationId);
    const rows = await this.db.message.findMany({
      where: { conversationId, ...(cursor ? { id: { lt: cursor } } : {}) },
      orderBy: { id: 'desc' },
      take: limit + 1,
      select: { id: true, body: true, createdAt: true, sender: { select: { id: true, name: true } } },
    });
    await this.db.conversationMember.update({
      where: { conversationId_userId: { conversationId, userId } },
      data: { lastReadAt: new Date() },
    });
    const hasMore = rows.length > limit;
    const items = rows.slice(0, limit);
    return { items: items.reverse(), nextCursor: hasMore ? items[0]!.id : null };
  }

  async send(userId: string, conversationId: string, rawBody: string) {
    const body = rawBody.trim();
    if (!body) throw new AppError('Mensagem vazia');
    if (body.length > MAX_BODY) throw new AppError(`Máximo de ${MAX_BODY} caracteres`);

    const [conversation, sender, member] = await Promise.all([
      this.db.conversation.findUnique({ where: { id: conversationId }, select: { type: true } }),
      this.db.user.findUnique({ where: { id: userId }, select: { maritalStatus: true } }),
      this.db.conversationMember.findUnique({
        where: { conversationId_userId: { conversationId, userId } },
        select: { userId: true },
      }),
    ]);
    if (!conversation || !sender) throw new NotFoundError('Conversa');

    const decision = canSendMessage({
      conversationType: conversation.type,
      senderStatus: sender.maritalStatus,
      isMember: Boolean(member),
    });
    if (!decision.allowed) throw new ForbiddenError(decision.reason);

    const message = await this.db.message.create({
      data: { conversationId, senderId: userId, body },
      select: { id: true, body: true, createdAt: true, conversationId: true, sender: { select: { id: true, name: true } } },
    });
    this.realtime.toConversation(conversationId, 'chat:message', message);
    return message;
  }
}
