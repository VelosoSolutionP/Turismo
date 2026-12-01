import { z } from 'zod';

const season = z.enum(['LONG_HOLIDAY', 'VACATION', 'YEAR_END']);
const status = z.enum(['DRAFT', 'PUBLISHED', 'CLOSED', 'CANCELLED']);

export const tripIdParams = z.object({ id: z.uuid() });

export const listTripsQuery = z.object({
  season: season.optional(),
  cursor: z.uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

const tripFields = z.object({
  title: z.string().trim().min(3).max(150),
  destination: z.string().trim().min(2).max(150),
  description: z.string().trim().min(10),
  season,
  status: status.default('DRAFT'),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  price: z.number().nonnegative(),
  capacity: z.number().int().positive().max(1000),
  coverUrl: z.string().max(500).regex(/^(https?:\/\/|\/)/, 'URL ou caminho começando com /').nullable().optional(),
  departureCity: z.string().trim().min(2).max(100).optional(),
  highlights: z.array(z.string().trim().min(2).max(200)).max(12).optional(),
  includes: z.array(z.string().trim().min(2).max(200)).max(15).optional(),
});

export const createTripBody = tripFields.refine((t) => t.endDate >= t.startDate, {
  message: 'A volta deve ser depois da ida',
  path: ['endDate'],
});

export const updateTripBody = tripFields.partial();

export type ListTripsQuery = z.infer<typeof listTripsQuery>;
export type CreateTripInput = z.infer<typeof createTripBody>;
export type UpdateTripInput = z.infer<typeof updateTripBody>;
