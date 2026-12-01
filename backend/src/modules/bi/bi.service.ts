import type { Database } from '../../infra/database.js';
import { cached } from '../../infra/redis.js';

const CACHE_TTL_SECONDS = 60;

export interface Period {
  from: Date;
  to: Date;
}

/** Painel BI da agência (somente ADMIN). Consultas agregadas, cacheadas no Redis. */
export class BiService {
  constructor(private readonly db: Database) {}

  overview(period: Period) {
    const key = `bi:overview:${period.from.toISOString()}:${period.to.toISOString()}`;
    return cached(key, CACHE_TTL_SECONDS, () => this.compute(period));
  }

  private async compute({ from, to }: Period) {
    const createdIn = { createdAt: { gte: from, lt: to } };

    const [revenue, byStatus, bySeason, monthly, occupancy, matches, invites, newTravelers, travelersByStatus] =
      await Promise.all([
        this.db.booking.aggregate({
          where: { status: 'CONFIRMED', confirmedAt: { gte: from, lt: to } },
          _sum: { amount: true },
          _count: true,
        }),
        this.db.booking.groupBy({ by: ['status'], where: createdIn, _count: true }),
        this.db.$queryRaw<{ season: string; revenue: number; bookings: number }[]>`
          SELECT t.season::text AS season, COALESCE(SUM(b.amount), 0)::float AS revenue, COUNT(*)::int AS bookings
          FROM bookings b JOIN trips t ON t.id = b.trip_id
          WHERE b.status = 'CONFIRMED' AND b.confirmed_at >= ${from} AND b.confirmed_at < ${to}
          GROUP BY t.season ORDER BY revenue DESC`,
        this.db.$queryRaw<{ month: string; revenue: number; bookings: number }[]>`
          SELECT to_char(date_trunc('month', b.confirmed_at), 'YYYY-MM') AS month,
                 SUM(b.amount)::float AS revenue, COUNT(*)::int AS bookings
          FROM bookings b
          WHERE b.status = 'CONFIRMED' AND b.confirmed_at >= ${from} AND b.confirmed_at < ${to}
          GROUP BY 1 ORDER BY 1`,
        this.db.trip.findMany({
          where: { status: { in: ['PUBLISHED', 'CLOSED'] }, endDate: { gte: new Date() } },
          orderBy: { startDate: 'asc' },
          take: 20,
          select: { id: true, title: true, season: true, startDate: true, capacity: true, seatsTaken: true, price: true },
        }),
        this.db.romanceMatch.count({ where: createdIn }),
        this.db.invite.groupBy({ by: ['status'], where: createdIn, _count: true }),
        this.db.user.count({ where: { role: 'TRAVELER', ...createdIn } }),
        this.db.user.groupBy({ by: ['maritalStatus'], where: { role: 'TRAVELER' }, _count: true }),
      ]);

    const countOf = <T extends string>(rows: { _count: number }[], field: string, value: T) =>
      (rows as unknown as Record<string, unknown>[]).find((r) => r[field] === value)?._count as number | undefined ?? 0;

    const totalBookings = byStatus.reduce((acc, r) => acc + r._count, 0);
    const confirmed = countOf(byStatus, 'status', 'CONFIRMED');
    const invitesSent = invites.reduce((acc, r) => acc + r._count, 0);

    return {
      period: { from, to },
      kpis: {
        revenue: Number(revenue._sum.amount ?? 0),
        confirmedBookings: revenue._count,
        averageTicket: revenue._count ? Number(revenue._sum.amount ?? 0) / revenue._count : 0,
        conversionRate: totalBookings ? confirmed / totalBookings : 0,
        newTravelers,
        romanceMatches: matches,
        invitesSent,
        invitesAccepted: countOf(invites, 'status', 'ACCEPTED'),
      },
      bookingsByStatus: {
        PENDING: countOf(byStatus, 'status', 'PENDING'),
        CONFIRMED: confirmed,
        CANCELLED: countOf(byStatus, 'status', 'CANCELLED'),
      },
      travelersByMaritalStatus: {
        SINGLE: countOf(travelersByStatus, 'maritalStatus', 'SINGLE'),
        MARRIED: countOf(travelersByStatus, 'maritalStatus', 'MARRIED'),
      },
      revenueBySeason: bySeason,
      revenueByMonth: monthly,
      occupancy: occupancy.map((t) => ({
        ...t,
        price: Number(t.price),
        occupancyRate: t.capacity ? t.seatsTaken / t.capacity : 0,
      })),
    };
  }
}
