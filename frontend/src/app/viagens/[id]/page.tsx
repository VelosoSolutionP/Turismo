import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { SeasonBadge } from '@/components/season-badge';
import { Card, Loading } from '@/components/ui';
import { serverApi } from '@/lib/api';
import { brl, date } from '@/lib/format';
import type { Trip } from '@/lib/types';
import { TripActions } from './trip-actions';

async function TripDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const trip = await serverApi<Trip>(`/trips/${id}`);
  if (!trip) notFound();

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <article>
        <div className="mb-6 h-56 overflow-hidden rounded-3xl bg-gradient-to-br from-sea-500 via-sea-600 to-sunset-500 sm:h-72">
          {/* capa vem de URL livre cadastrada pela agência; next/image exigiria whitelist de domínios */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {trip.coverUrl && <img src={trip.coverUrl} alt="" className="h-full w-full object-cover" />}
        </div>
        <SeasonBadge season={trip.season} />
        <h1 className="mt-3 text-3xl font-extrabold">{trip.title}</h1>
        <p className="mt-1 text-ink-500">
          {trip.destination} · {date(trip.startDate)} a {date(trip.endDate)}
        </p>
        <p className="mt-6 whitespace-pre-line leading-relaxed text-ink-700">{trip.description}</p>
      </article>
      <aside>
        <Card className="sticky top-24">
          <p className="text-sm text-ink-500">por pessoa</p>
          <p className="text-3xl font-extrabold">{brl(trip.price)}</p>
          <p className="mt-1 text-sm text-ink-500">
            {trip.seatsLeft > 0 ? `${trip.seatsLeft} de ${trip.capacity} vagas disponíveis` : 'Esgotada'}
          </p>
          <TripActions trip={trip} />
        </Card>
      </aside>
    </div>
  );
}

export default function TripPage({ params }: PageProps<'/viagens/[id]'>) {
  return (
    <Suspense fallback={<Loading />}>
      <TripDetail params={params} />
    </Suspense>
  );
}
