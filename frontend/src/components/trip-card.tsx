import Link from 'next/link';
import { brl, nights, shortDate } from '@/lib/format';
import type { Trip } from '@/lib/types';
import { SeasonBadge } from './season-badge';
import { TripCover } from './trip-cover';

/**
 * Card que gira ao passar o mouse.
 * Frente: foto, datas e preço. Verso: a foto salta pra fora do card e entram
 * os destaques do roteiro e o que está incluso.
 * Em tela de toque (sem hover) fica só a frente.
 */
export function TripCard({ trip, priority = false }: { trip: Trip; priority?: boolean }) {
  const soldOut = trip.seatsLeft <= 0;
  const occupancy = trip.capacity ? trip.seatsTaken / trip.capacity : 0;
  const n = nights(trip.startDate, trip.endDate);

  return (
    <Link href={`/viagens/${trip.id}`} className="flip group block h-[480px]" aria-label={`${trip.title}, ${brl(trip.price)}`}>
      <div className="flip-inner">
        {/* ---------- frente ---------- */}
        <div className="flip-face flex flex-col overflow-hidden">
          <div className="relative h-60 shrink-0 overflow-hidden">
            <div className="absolute inset-0 transition duration-700 [transition-timing-function:var(--ease)] group-hover:scale-110">
              <TripCover src={trip.coverUrl} alt={trip.destination} priority={priority} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
            <div className="absolute left-3 top-3"><SeasonBadge season={trip.season} onImage /></div>
            <div className="absolute inset-x-4 bottom-3 flex items-end justify-between text-sm text-white">
              <span className="font-semibold">
                {shortDate(trip.startDate)} → {shortDate(trip.endDate)}
              </span>
              <span className="rounded-full bg-black/45 px-2.5 py-1 backdrop-blur">{n} noites</span>
            </div>
          </div>
          <div className="flex flex-1 flex-col gap-2 p-5">
            <h3 className="text-xl font-bold leading-snug text-fg">{trip.title}</h3>
            <p className="text-dim">{trip.destination}</p>
            <div className="mt-auto">
              <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-ink-100" title={`${trip.seatsTaken} de ${trip.capacity} lugares vendidos`}>
                <div className="h-full rounded-full bg-gradient-to-r from-c1 via-c2 to-c3" style={{ width: `${Math.max(occupancy * 100, 4)}%` }} />
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <span className="text-sm text-dim">a partir de</span>
                  <p className="font-display text-2xl font-extrabold text-fg">{brl(trip.price)}</p>
                </div>
                <span className={soldOut ? 'font-semibold text-red-500' : 'text-sm text-dim'}>{soldOut ? 'Esgotada' : `${trip.seatsLeft} vagas`}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ---------- verso ---------- */}
        <div className="flip-face flip-back flex flex-col px-6 pb-6 pt-[118px]" aria-hidden>
          <div className="pop">
            <TripCover src={trip.coverUrl} alt="" sizes="(max-width: 1024px) 50vw, 33vw" />
          </div>
          <h3 className="text-xl font-bold leading-snug">{trip.title}</h3>
          <ul className="mt-3 space-y-1.5 text-[15px]">
            {trip.highlights.slice(0, 4).map((h) => (
              <li key={h} className="flex gap-2">
                <span className="grad shrink-0">✦</span>
                <span className="line-clamp-1 text-ink-700">{h}</span>
              </li>
            ))}
          </ul>
          {trip.includes.length > 0 && (
            <p className="mt-3 line-clamp-2 text-sm text-dim">
              <span className="font-semibold text-fg">Inclui:</span> {trip.includes.slice(0, 3).join(' · ')}
              {trip.includes.length > 3 && ` e mais ${trip.includes.length - 3}`}
            </p>
          )}
          <div className="mt-auto flex items-center justify-between pt-3">
            <p className="grad font-display text-2xl font-extrabold">{brl(trip.price)}</p>
            <span className="btn-primary rounded-xl px-4 py-2 text-sm font-bold">Ver roteiro →</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
