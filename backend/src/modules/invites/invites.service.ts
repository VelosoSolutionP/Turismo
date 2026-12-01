import { randomBytes } from 'node:crypto';
import type { Database } from '../../infra/database.js';
import { env } from '../../config/env.js';
import { AppError, NotFoundError } from '../../shared/errors.js';
import { toMoney } from '../../shared/mappers.js';
import { notify } from '../whatsapp/whatsapp.client.js';

const INVITE_TTL_DAYS = 14;

export class InvitesService {
  constructor(private readonly db: Database) {}

  /** Qualquer viajante (solteiro ou casado) convida alguém; o convite vai pelo WhatsApp. */
  async create(senderId: string, tripId: string, inviteePhone: string) {
    const [trip, sender] = await Promise.all([
      this.db.trip.findUnique({ where: { id: tripId }, select: { id: true, title: true, status: true } }),
      this.db.user.findUnique({ where: { id: senderId }, select: { name: true } }),
    ]);
    if (!trip || trip.status !== 'PUBLISHED' || !sender) throw new NotFoundError('Viagem');

    const invite = await this.db.invite.create({
      data: {
        tripId,
        senderId,
        inviteePhone,
        token: randomBytes(24).toString('base64url'),
        expiresAt: new Date(Date.now() + INVITE_TTL_DAYS * 86_400_000),
      },
    });
    const link = `${env.FRONTEND_URL}/convite/${invite.token}`;
    notify(inviteePhone, `${sender.name} te convidou para a viagem "${trip.title}" pela Turimo! Veja aqui: ${link}`);
    return { id: invite.id, link, expiresAt: invite.expiresAt };
  }

  async findByToken(token: string) {
    const invite = await this.db.invite.findUnique({
      where: { token },
      select: {
        status: true, expiresAt: true,
        sender: { select: { name: true } },
        trip: { select: { id: true, title: true, destination: true, startDate: true, endDate: true, price: true, coverUrl: true } },
      },
    });
    if (!invite) throw new NotFoundError('Convite');
    const expired = invite.status === 'EXPIRED' || invite.expiresAt < new Date();
    return { ...invite, status: expired ? 'EXPIRED' : invite.status, trip: { ...invite.trip, price: toMoney(invite.trip.price) } };
  }

  async accept(token: string) {
    const invite = await this.findByToken(token);
    if (invite.status === 'EXPIRED') throw new AppError('Convite expirado', 410, 'GONE');
    await this.db.invite.update({ where: { token }, data: { status: 'ACCEPTED' } });
    return { tripId: invite.trip.id };
  }

  async listMine(senderId: string) {
    return this.db.invite.findMany({
      where: { senderId },
      orderBy: { createdAt: 'desc' },
      select: { id: true, inviteePhone: true, status: true, createdAt: true, trip: { select: { id: true, title: true } } },
    });
  }
}
