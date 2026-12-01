import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SeasonBadge } from '@/components/season-badge';
import { TripCover } from '@/components/trip-cover';
import { Loading } from '@/components/ui';
import { serverApi } from '@/lib/api';
import { creditFor } from '@/lib/credits';
import { brl, date, nights } from '@/lib/format';
import type { Trip } from '@/lib/types';
import { TripActions } from './trip-actions';

async function TripDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const trip = await serverApi<Trip>(`/trips/${id}`);
  if (!trip) notFound();
  const credit = creditFor(trip.coverUrl);
  const n = nights(trip.startDate, trip.endDate);

  return (
    <>
      <section className="relative -mt-28 mb-10 ml-[calc(50%-50vw)] h-[62vh] min-h-[420px] w-screen overflow-hidden">
        <TripCover src={trip.coverUrl} alt={trip.destination} priority sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/30" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-10 sm:px-6">
          <Link href="/#viagens" className="mb-4 inline-block font-mono text-xs uppercase tracking-widest text-white/80 hover:text-white">← todas as viagens</Link>
          <div className="flex flex-wrap items-center gap-2">
            <SeasonBadge season={trip.season} onImage />
            <span className="rounded-full bg-black/40 px-2.5 py-0.5 font-mono text-[11px] text-white backdrop-blur">{n} noites</span>
          </div>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold text-white drop-shadow-lg sm:text-6xl">{trip.title}</h1>
          <p className="mt-2 text-lg text-white/85">
            {trip.destination} · {date(trip.startDate)} a {date(trip.endDate)}
          </p>
        </div>
        {credit && (
          <a href={credit.fonte} target="_blank" rel="noopener noreferrer" className="absolute bottom-2 right-3 font-mono text-[10px] text-white/60 hover:text-white">
            Foto: {credit.autor} · {credit.licenca}
          </a>
        )}
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <article className="flex flex-col gap-8">
          <div className="space-y-4 text-lg leading-relaxed text-ink-700">
            {trip.description.split('\n\n').map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>

          {trip.highlights.length > 0 && (
            <section>
              <p className="eyebrow">Destaques do roteiro</p>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {trip.highlights.map((h) => (
                  <li key={h} className="glass flex gap-3 p-4">
                    <span className="grad font-display text-lg">✦</span>
                    <span className="text-fg">{h}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {trip.includes.length > 0 && (
            <section>
              <p className="eyebrow">O pacote inclui</p>
              <ul className="glass mt-4 divide-y divide-line">
                {trip.includes.map((i) => (
                  <li key={i} className="flex items-center gap-3 px-5 py-3.5">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sea-100 text-xs text-accent-fg">✓</span>
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <aside>
          <div className="glass sticky top-28 p-6">
            <p className="font-mono text-[11px] uppercase tracking-widest text-dim">por pessoa · saída de {trip.departureCity}</p>
            <p className="mt-1 font-display text-4xl font-extrabold">{brl(trip.price)}</p>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
              <div className="h-full rounded-full bg-gradient-to-r from-c1 to-c2" style={{ width: `${Math.max((trip.seatsTaken / trip.capacity) * 100, 4)}%` }} />
            </div>
            <p className="mt-2 text-sm text-dim">
              {trip.seatsLeft > 0 ? `${trip.seatsLeft} de ${trip.capacity} vagas disponíveis` : 'Esgotada'}
            </p>
            <TripActions trip={trip} />
          </div>
        </aside>
      </div>
    </>
  );
}

export default function TripPage({ params }: PageProps<'/viagens/[id]'>) {
  return (
    <Suspense fallback={<Loading />}>
      <TripDetail params={params} />
    </Suspense>
  );
}
