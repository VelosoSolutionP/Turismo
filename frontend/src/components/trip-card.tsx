import Link from 'next/link';
import { brl, nights, shortDate } from '@/lib/format';
import type { Trip } from '@/lib/types';
import { SeasonBadge } from './season-badge';
import { TripCover } from './trip-cover';

export function TripCard({ trip, priority = false }: { trip: Trip; priority?: boolean }) {
  const soldOut = trip.seatsLeft <= 0;
  const occupancy = trip.capacity ? trip.seatsTaken / trip.capacity : 0;
  const n = nights(trip.startDate, trip.endDate);

  return (
    <Link
      href={`/viagens/${trip.id}`}
      className="group glass flex flex-col overflow-hidden !rounded-3xl transition duration-500 [transition-timing-function:var(--ease)] hover:-translate-y-1 hover:border-accent/60"
    >
      <div className="relative h-52 overflow-hidden">
        <div className="absolute inset-0 transition duration-700 [transition-timing-function:var(--ease)] group-hover:scale-105">
          <TripCover src={trip.coverUrl} alt={trip.destination} priority={priority} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div className="absolute left-3 top-3"><SeasonBadge season={trip.season} onImage /></div>
        <div className="absolute inset-x-4 bottom-3 flex items-end justify-between text-white">
          <span className="font-mono text-xs uppercase tracking-widest text-white/85">
            {shortDate(trip.startDate)} → {shortDate(trip.endDate)}
          </span>
          <span className="rounded-full bg-black/40 px-2.5 py-1 font-mono text-[11px] backdrop-blur">{n} noites</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="text-lg font-bold leading-snug text-fg group-hover:text-accent-fg">{trip.title}</h3>
          <p className="text-sm text-dim">{trip.destination}</p>
        </div>
        {trip.highlights[0] && <p className="line-clamp-2 text-sm text-ink-700">✦ {trip.highlights[0]}</p>}
        <div className="mt-auto">
          <div className="mb-3 h-1 w-full overflow-hidden rounded-full bg-ink-100" title={`${trip.seatsTaken} de ${trip.capacity} lugares vendidos`}>
            <div className="h-full rounded-full bg-gradient-to-r from-c1 to-c2" style={{ width: `${Math.max(occupancy * 100, 4)}%` }} />
          </div>
          <div className="flex items-end justify-between">
            <div>
              <span className="text-xs text-dim">a partir de</span>
              <p className="font-display text-xl font-extrabold text-fg">{brl(trip.price)}</p>
            </div>
            <span className={soldOut ? 'text-sm font-semibold text-red-500' : 'font-mono text-xs text-dim'}>
              {soldOut ? 'Esgotada' : `${trip.seatsLeft} vagas`}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
