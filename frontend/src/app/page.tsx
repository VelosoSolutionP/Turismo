import Link from 'next/link';
import { Suspense } from 'react';
import { TripCard } from '@/components/trip-card';
import { Loading } from '@/components/ui';
import { serverApi } from '@/lib/api';
import { SEASON_LABEL } from '@/lib/format';
import type { Season, Trip } from '@/lib/types';

const SEASONS = Object.keys(SEASON_LABEL) as Season[];

async function TripList({ searchParams }: { searchParams: Promise<{ season?: string }> }) {
  const { season } = await searchParams;
  const valid = SEASONS.includes(season as Season) ? (season as Season) : undefined;
  const data = await serverApi<{ items: Trip[] }>(`/trips${valid ? `?season=${valid}` : ''}`);

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2">
        {[undefined, ...SEASONS].map((s) => (
          <Link
            key={s ?? 'all'}
            href={s ? `/?season=${s}` : '/'}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ring-1 ${
              s === valid ? 'bg-sea-600 text-white ring-sea-600' : 'bg-white text-ink-700 ring-ink-200 hover:bg-ink-100'
            }`}
          >
            {s ? SEASON_LABEL[s] : 'Todas'}
          </Link>
        ))}
      </div>
      {!data ? (
        <p className="text-ink-500">Não foi possível carregar as viagens agora.</p>
      ) : data.items.length === 0 ? (
        <p className="text-ink-500">Nenhuma viagem aberta nesta temporada.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((t) => (
            <TripCard key={t.id} trip={t} />
          ))}
        </div>
      )}
    </>
  );
}

export default function Home({ searchParams }: PageProps<'/'>) {
  return (
    <>
      <section className="mb-10 overflow-hidden rounded-3xl bg-gradient-to-br from-sea-700 via-sea-600 to-sunset-500 px-6 py-12 text-white sm:px-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-white/80">Excursões em grupo</p>
        <h1 className="mt-2 max-w-2xl text-3xl font-extrabold leading-tight sm:text-5xl">
          Feriadão, férias e réveillon com a galera.
        </h1>
        <p className="mt-4 max-w-xl text-white/90">
          Reserve sua vaga, chame os amigos e converse com o grupo antes de embarcar. Solteiro(a)? Ative o Cupido 💘
        </p>
      </section>
      <h2 className="mb-4 text-xl font-bold">Próximas viagens</h2>
      <Suspense fallback={<Loading />}>
        <TripList searchParams={searchParams as Promise<{ season?: string }>} />
      </Suspense>
    </>
  );
}
