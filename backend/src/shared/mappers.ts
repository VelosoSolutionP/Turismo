import type { Decimal } from '@prisma/client-runtime-utils';

/** Converte Decimal do Prisma para number na borda HTTP. */
export const toMoney = (value: Decimal | number | string): number => Number(value);
