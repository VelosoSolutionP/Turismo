import type { Database } from '../../infra/database.js';
import type { RealtimePublisher } from '../../infra/realtime.js';
import { invalidate } from '../../infra/redis.js';
import { AppError, ConflictError, NotFoundError } from '../../shared/errors.js';
import { toMoney } from '../../shared/mappers.js';
import { ChatService } from '../chat/chat.service.js';
import { notify } from '../whatsapp/whatsapp.client.js';

const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const ptDate = (d: Date) => d.toLocaleDateString('pt-BR', { timeZone: 'UTC' });

const bookingSelect = {
  id: true, status: true, amount: true, createdAt: true, confirmedAt: true,
  trip: { select: { id: true, title: true, destination: true, startDate: true, endDate: true } },
  user: { select: { id: true, name: true, phone: true, maritalStatus: true } },
} as const;

type BookingRow = { amount: unknown } & Record<string, unknown>;
const toDto = <T extends BookingRow>(b: T) => ({ ...b, amount: toMoney(b.amount as number) });

export class BookingsService {
  constructor(
    private readonly db: Database,
    private readonly realtime: RealtimePublisher,
  ) {}

  /** Viajante reserva: fica PENDENTE até a agência confirmar o pagamento. */
  async request(userId: string, tripId: string) {
    const trip = await this.db.trip.findUnique({ where: { id: tripId } });
    if (!trip || trip.status !== 'PUBLISHED') throw new NotFoundError('Viagem');
    if (trip.seatsTaken >= trip.capacity) throw new ConflictError('Viagem esgotada');

    const existing = await this.db.booking.findUnique({ where: { tripId_userId: { tripId, userId } } });
    if (existing && existing.status !== 'CANCELLED') throw new ConflictError('Você já tem reserva nesta viagem');

    const booking = existing
      ? await this.db.booking.update({
          where: { id: existing.id },
          data: { status: 'PENDING', amount: trip.price, confirmedAt: null },
          select: bookingSelect,
        })
      : await this.db.booking.create({ data: { tripId, userId, amount: trip.price }, select: bookingSelect });

    await invalidate('bi:*');
    notify(booking.user.phone, `Turimo: recebemos sua reserva para ${trip.title} (${brl(toMoney(trip.price))}). Assim que o pagamento for confirmado avisamos por aqui!`);
    return toDto(booking);
  }

  async listMine(userId: string) {
    const rows = await this.db.booking.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, select: bookingSelect });
    return rows.map(toDto);
  }

  async listAll(status?: 'PENDING' | 'CONFIRMED' | 'CANCELLED') {
    const rows = await this.db.booking.findMany({
      where: status ? { status } : {},
      orderBy: { createdAt: 'desc' },
      take: 500,
      select: bookingSelect,
    });
    return rows.map(toDto);
  }

  /**
   * Admin confirma o pagamento. Numa única transação:
   * ocupa o lugar (UPDATE condicional — sem overbooking), confirma e coloca no chat do grupo.
   */
  async confirm(bookingId: string) {
    const { booking, conversationId } = await this.db.$transaction(async (tx) => {
      const current = await tx.booking.findUnique({ where: { id: bookingId } });
      if (!current) throw new NotFoundError('Reserva');
      if (current.status !== 'PENDING') throw new AppError('Só reservas pendentes podem ser confirmadas', 422);

      const seat = await tx.trip.updateMany({
        where: { id: current.tripId, seatsTaken: { lt: this.db.trip.fields.capacity } },
        data: { seatsTaken: { increment: 1 } },
      });
      if (seat.count === 0) throw new ConflictError('Viagem esgotada');

      const booking = await tx.booking.update({
        where: { id: bookingId },
        data: { status: 'CONFIRMED', confirmedAt: new Date() },
        select: bookingSelect,
      });
      const conversationId = await ChatService.ensureGroupConversation(tx, current.tripId);
      await tx.conversationMember.upsert({
        where: { conversationId_userId: { conversationId, userId: current.userId } },
        create: { conversationId, userId: current.userId },
        update: {},
      });
      return { booking, conversationId };
    });

    await invalidate('bi:*');
    this.realtime.joinConversation(booking.user.id, conversationId);
    this.realtime.toUser(booking.user.id, 'booking:confirmed', { bookingId, tripId: booking.trip.id });
    notify(
      booking.user.phone,
      `Turimo: reserva CONFIRMADA! ${booking.trip.title} — ${booking.trip.destination}, de ${ptDate(booking.trip.startDate)} a ${ptDate(booking.trip.endDate)}. O chat do grupo já está liberado no app.`,
    );
    return toDto(booking);
  }

  /** Cancela; se estava confirmada, libera o lugar e tira o viajante dos chats da viagem. */
  async cancel(bookingId: string, actor: { id: string; isAdmin: boolean }) {
    const booking = await this.db.$transaction(async (tx) => {
      const current = await tx.booking.findUnique({ where: { id: bookingId } });
      if (!current || (!actor.isAdmin && current.userId !== actor.id)) throw new NotFoundError('Reserva');
      if (current.status === 'CANCELLED') throw new AppError('Reserva já cancelada', 422);

      if (current.status === 'CONFIRMED') {
        await tx.trip.update({ where: { id: current.tripId }, data: { seatsTaken: { decrement: 1 } } });
        await tx.conversationMember.deleteMany({
          where: { userId: current.userId, conversation: { tripId: current.tripId } },
        });
      }
      return tx.booking.update({ where: { id: bookingId }, data: { status: 'CANCELLED' }, select: bookingSelect });
    });

    await invalidate('bi:*');
    notify(booking.user.phone, `Turimo: sua reserva para ${booking.trip.title} foi cancelada.`);
    return toDto(booking);
  }
}
