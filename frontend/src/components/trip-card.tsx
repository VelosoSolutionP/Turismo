import Link from 'next/link';
import { brl, date } from '@/lib/format';
import type { Trip } from '@/lib/types';
import { SeasonBadge } from './season-badge';

export function TripCard({ trip }: { trip: Trip }) {
  const soldOut = trip.seatsLeft <= 0;
  return (
    <Link
      href={`/viagens/${trip.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-ink-100 transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative h-40 bg-gradient-to-br from-sea-500 via-sea-600 to-sunset-500">
        {/* capa vem de URL livre cadastrada pela agência; next/image exigiria whitelist de domínios */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {trip.coverUrl && <img src={trip.coverUrl} alt="" className="h-full w-full object-cover" />}
        <div className="absolute left-3 top-3">
          <SeasonBadge season={trip.season} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-semibold text-ink-900 group-hover:text-sea-700">{trip.title}</h3>
        <p className="text-sm text-ink-500">
          {trip.destination} · {date(trip.startDate)} a {date(trip.endDate)}
        </p>
        <div className="mt-auto flex items-end justify-between pt-2">
          <span className="text-lg font-bold text-ink-900">{brl(trip.price)}</span>
          <span className={soldOut ? 'text-sm font-semibold text-red-600' : 'text-sm text-ink-500'}>
            {soldOut ? 'Esgotada' : `${trip.seatsLeft} vagas`}
          </span>
        </div>
      </div>
    </Link>
  );
}
