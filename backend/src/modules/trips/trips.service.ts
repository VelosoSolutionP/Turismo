import type { Database } from '../../infra/database.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { AppError, NotFoundError } from '../../shared/errors.js';
import { toMoney } from '../../shared/mappers.js';
import type { CreateTripInput, ListTripsQuery, UpdateTripInput } from './trips.schemas.js';

type TripRow = Prisma.TripGetPayload<object>;

export const toTripDto = (t: TripRow) => ({
  ...t,
  price: toMoney(t.price),
  seatsLeft: t.capacity - t.seatsTaken,
});

export class TripsService {
  constructor(private readonly db: Database) {}

  /** Vitrine pública: só publicadas e futuras (usa o índice parcial trips_published_start_idx). */
  async listPublished(q: ListTripsQuery) {
    const rows = await this.db.trip.findMany({
      where: { status: 'PUBLISHED', startDate: { gte: new Date() }, ...(q.season ? { season: q.season } : {}) },
      orderBy: [{ startDate: 'asc' }, { id: 'asc' }],
      take: q.limit + 1,
      ...(q.cursor ? { cursor: { id: q.cursor }, skip: 1 } : {}),
    });
    const hasMore = rows.length > q.limit;
    const items = rows.slice(0, q.limit).map(toTripDto);
    return { items, nextCursor: hasMore ? items.at(-1)!.id : null };
  }

  async listAll() {
    const rows = await this.db.trip.findMany({ orderBy: { startDate: 'desc' } });
    return rows.map(toTripDto);
  }

  async findById(id: string, opts: { includeDrafts?: boolean } = {}) {
    const trip = await this.db.trip.findUnique({ where: { id } });
    if (!trip || (!opts.includeDrafts && trip.status === 'DRAFT')) throw new NotFoundError('Viagem');
    return toTripDto(trip);
  }

  async create(input: CreateTripInput, adminId: string) {
    return toTripDto(await this.db.trip.create({ data: { ...input, createdById: adminId } }));
  }

  async update(id: string, input: UpdateTripInput) {
    const current = await this.findById(id, { includeDrafts: true });
    if (input.capacity !== undefined && input.capacity < current.seatsTaken) {
      throw new AppError(`Já existem ${current.seatsTaken} lugares confirmados`, 422, 'CAPACITY_TOO_LOW');
    }
    return toTripDto(await this.db.trip.update({ where: { id }, data: input }));
  }
}
