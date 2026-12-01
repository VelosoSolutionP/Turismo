import type { BookingStatus, Season } from './types';

export const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const date = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
export const time = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
export const pct = (n: number) => `${Math.round(n * 100)}%`;

export const SEASON_LABEL: Record<Season, string> = {
  LONG_HOLIDAY: 'Feriado prolongado',
  VACATION: 'Férias',
  YEAR_END: 'Fim de ano',
};

export const BOOKING_LABEL: Record<BookingStatus, string> = {
  PENDING: 'Aguardando pagamento',
  CONFIRMED: 'Confirmada',
  CANCELLED: 'Cancelada',
};

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const DAY_MS = 86_400_000;
export const nights = (start: string, end: string) => Math.round((Date.parse(end) - Date.parse(start)) / DAY_MS);
export const shortDate = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', timeZone: 'UTC' }).replace('.', '');
