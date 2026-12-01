import type { Database } from '../../infra/database.js';
import type { RealtimePublisher } from '../../infra/realtime.js';
import { AppError, ForbiddenError, NotFoundError } from '../../shared/errors.js';
import { ageOn, areCompatible, canUseRomance, canonicalPair, type RomanceProfile } from './romance.policy.js';

const profileSelect = {
  id: true, name: true, bio: true, maritalStatus: true, cupidOptIn: true,
  gender: true, interestedIn: true, birthDate: true,
} as const;

export class RomanceService {
  constructor(
    private readonly db: Database,
    private readonly realtime: RealtimePublisher,
  ) {}

  /** Só quem está CONFIRMADO na viagem e é elegível ao Cupido. */
  private async eligibleTraveler(userId: string, tripId: string) {
    const booking = await this.db.booking.findUnique({
      where: { tripId_userId: { tripId, userId } },
      select: { status: true, user: { select: profileSelect } },
    });
    if (!booking || booking.status !== 'CONFIRMED') {
      throw new ForbiddenError('O Cupido abre para quem está confirmado na viagem');
    }
    if (!canUseRomance(booking.user)) {
      throw new ForbiddenError('O Cupido é só para solteiros maiores de idade que ativaram o modo romance');
    }
    return booking.user;
  }

  /** Perfis compatíveis da mesma viagem que eu ainda não curti. */
  async candidates(userId: string, tripId: string) {
    const me = await this.eligibleTraveler(userId, tripId);
    const [others, liked] = await Promise.all([
      this.db.booking.findMany({
        where: { tripId, status: 'CONFIRMED', userId: { not: userId }, user: { maritalStatus: 'SINGLE', cupidOptIn: true } },
        select: { user: { select: profileSelect } },
      }),
      this.db.cupidLike.findMany({ where: { tripId, fromId: userId }, select: { toId: true } }),
    ]);
    const alreadyLiked = new Set(liked.map((l) => l.toId));
    return others
      .map((b) => b.user)
      .filter((u) => !alreadyLiked.has(u.id) && areCompatible(me, u))
      .map((u) => ({ id: u.id, name: u.name, bio: u.bio, gender: u.gender, age: ageOn(u.birthDate) }));
  }

  /** Curtir. Se for recíproco vira match e abre o chat privado (ROMANCE). */
  async like(userId: string, tripId: string, toId: string) {
    if (userId === toId) throw new AppError('Não dá pra curtir a si mesmo');
    const me = await this.eligibleTraveler(userId, tripId);
    const target = await this.eligibleTraveler(toId, tripId).catch(() => {
      throw new NotFoundError('Perfil');
    });
    if (!areCompatible(me, target as RomanceProfile)) throw new NotFoundError('Perfil');

    await this.db.cupidLike.upsert({
      where: { tripId_fromId_toId: { tripId, fromId: userId, toId } },
      create: { tripId, fromId: userId, toId },
      update: {},
    });

    const reciprocal = await this.db.cupidLike.findUnique({
      where: { tripId_fromId_toId: { tripId, fromId: toId, toId: userId } },
      select: { id: true },
    });
    if (!reciprocal) return { matched: false as const };

    const [userAId, userBId] = canonicalPair(userId, toId);
    const match = await this.db.$transaction(async (tx) => {
      const existing = await tx.romanceMatch.findUnique({ where: { tripId_userAId_userBId: { tripId, userAId, userBId } } });
      if (existing) return existing;
      const conversation = await tx.conversation.create({
        data: { tripId, type: 'ROMANCE', members: { create: [{ userId: userAId }, { userId: userBId }] } },
      });
      return tx.romanceMatch.create({ data: { tripId, userAId, userBId, conversationId: conversation.id } });
    });

    for (const [who, partner] of [[me, target], [target, me]] as const) {
      this.realtime.joinConversation(who.id, match.conversationId);
      this.realtime.toUser(who.id, 'romance:match', {
        conversationId: match.conversationId,
        tripId,
        partner: { id: partner.id, name: partner.name },
      });
    }
    return { matched: true as const, conversationId: match.conversationId };
  }

  async myMatches(userId: string) {
    const rows = await this.db.romanceMatch.findMany({
      where: { OR: [{ userAId: userId }, { userBId: userId }] },
      orderBy: { createdAt: 'desc' },
      select: {
        conversationId: true, createdAt: true,
        trip: { select: { id: true, title: true } },
        userA: { select: { id: true, name: true } },
        userB: { select: { id: true, name: true } },
      },
    });
    return rows.map((m) => ({
      conversationId: m.conversationId,
      createdAt: m.createdAt,
      trip: m.trip,
      partner: m.userA.id === userId ? m.userB : m.userA,
    }));
  }
}
