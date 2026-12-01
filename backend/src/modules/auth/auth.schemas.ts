import { z } from 'zod';

const phone = z.string().regex(/^\d{12,13}$/, 'Use DDI+DDD+número, só dígitos. Ex: 5531999999999');

export const registerBody = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().max(160).transform((v) => v.toLowerCase()),
  phone: phone.optional(),
  password: z.string().min(8).max(72),
  maritalStatus: z.enum(['SINGLE', 'MARRIED']),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  interestedIn: z.enum(['MALE', 'FEMALE', 'OTHER']).nullable().optional(),
  birthDate: z.coerce.date(),
});

export const loginBody = z.object({
  email: z.email().transform((v) => v.toLowerCase()),
  password: z.string().min(1),
});

export const updateProfileBody = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: phone.nullable().optional(),
  bio: z.string().max(500).nullable().optional(),
  maritalStatus: z.enum(['SINGLE', 'MARRIED']).optional(),
  interestedIn: z.enum(['MALE', 'FEMALE', 'OTHER']).nullable().optional(),
  cupidOptIn: z.boolean().optional(),
});

export type RegisterInput = z.infer<typeof registerBody>;
export type UpdateProfileInput = z.infer<typeof updateProfileBody>;
