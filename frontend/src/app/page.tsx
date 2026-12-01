import Link from 'next/link';
import { cache, Suspense } from 'react';
import { TripCard } from '@/components/trip-card';
import { TripCover } from '@/components/trip-cover';
import { serverApi } from '@/lib/api';
import { config } from '@/lib/config';
import { brl, nights, SEASON_LABEL, shortDate } from '@/lib/format';
import type { Season, Trip } from '@/lib/types';

const SEASONS = Object.keys(SEASON_LABEL) as Season[];

/** Uma ida à API por requisição, compartilhada entre as seções. */
const getTrips = cache(async () => (await serverApi<{ items: Trip[] }>('/trips?limit=50'))?.items ?? null);

const SEASON_COPY: Record<Season, { title: string; text: string; icon: string }> = {
  LONG_HOLIDAY: { title: 'Feriados prolongados', text: 'Carnaval, Semana Santa, Tiradentes, Corpus Christi e os feriadões do ano.', icon: '◆' },
  VACATION: { title: 'Férias', text: 'Uma semana inteira de praia, dunas e piscinas naturais em janeiro e julho.', icon: '◈' },
  YEAR_END: { title: 'Fim de ano', text: 'Natal iluminado na serra e réveillon com o pé na areia.', icon: '✦' },
};

const DAY_MS = 86_400_000;
/** Dias até o embarque (renderizado por requisição, dentro do Suspense). */
const daysUntil = (iso: string) => Math.max(0, Math.ceil((Date.parse(iso) - Date.now()) / DAY_MS));

export default function Home({ searchParams }: PageProps<'/'>) {
  return (
    <>
      <section className="grid items-center gap-10 pb-16 pt-6 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="eyebrow">Excursões em grupo · saindo de Belo Horizonte</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            Feriadão, férias e réveillon <span className="grad">com a galera.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-dim">
            Roteiros prontos com transporte, hospedagem e guia. Você reserva a vaga, entra no chat do grupo antes de embarcar e,
            se estiver solteiro(a), ainda pode ativar o Cupido da viagem.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="#viagens" className="btn-primary rounded-xl px-6 py-3 font-semibold">Ver próximas viagens</Link>
            {config.whatsapp && (
              <a href={`https://wa.me/${config.whatsapp}`} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-ink-100 px-6 py-3 font-semibold ring-1 ring-brd transition hover:bg-ink-200">
                Falar no WhatsApp
              </a>
            )}
          </div>
          <Suspense fallback={<div className="mt-10 h-16" />}>
            <HeroStats />
          </Suspense>
        </div>
        <Suspense fallback={<div className="glass h-[420px] animate-pulse !rounded-3xl" />}>
          <NextDeparture />
        </Suspense>
      </section>

      <Suspense fallback={null}>
        <SeasonPortal />
      </Suspense>

      <section id="viagens" className="scroll-mt-28 py-12">
        <p className="eyebrow">Catálogo</p>
        <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">Próximas viagens</h2>
        <Suspense fallback={<p className="py-10 text-dim">Carregando viagens…</p>}>
          <TripList searchParams={searchParams as Promise<{ season?: string }>} />
        </Suspense>
      </section>

      <HowItWorks />
      <Community />
    </>
  );
}

async function HeroStats() {
  const trips = await getTrips();
  if (!trips?.length) return null;
  const destinations = new Set(trips.map((t) => t.destination)).size;
  const seats = trips.reduce((acc, t) => acc + t.seatsLeft, 0);
  const stats = [
    { value: String(destinations), label: 'destinos' },
    { value: '3', label: 'temporadas' },
    { value: String(seats), label: 'vagas abertas' },
  ];
  return (
    <dl className="mt-10 flex gap-8">
      {stats.map((s) => (
        <div key={s.label}>
          <dt className="sr-only">{s.label}</dt>
          <dd className="font-display text-3xl font-extrabold text-fg">{s.value}</dd>
          <dd className="font-mono text-[11px] uppercase tracking-widest text-dim">{s.label}</dd>
        </div>
      ))}
    </dl>
  );
}

/** "Cartão de embarque" da próxima saída. */
async function NextDeparture() {
  const trip = (await getTrips())?.find((t) => t.seatsLeft > 0);
  if (!trip) return null;
  const daysTo = daysUntil(trip.startDate);
  return (
    <Link href={`/viagens/${trip.id}`} className="group glass relative block overflow-hidden !rounded-3xl p-3 transition duration-500 hover:border-accent/60">
      <div className="relative h-64 overflow-hidden rounded-2xl">
        <TripCover src={trip.coverUrl} alt={trip.destination} priority sizes="(max-width: 1024px) 100vw, 45vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-black/45 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-white backdrop-blur">
          Próximo embarque · em {daysTo} dias
        </span>
        <div className="absolute inset-x-4 bottom-4 text-white">
          <p className="font-display text-2xl font-extrabold">{trip.title}</p>
          <p className="text-sm text-white/80">{trip.destination}</p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 px-3 pb-2 pt-4 font-mono text-[11px] uppercase tracking-widest text-dim">
        <div>
          <p>Embarque</p>
          <p className="mt-1 font-sans text-base font-bold normal-case tracking-normal text-fg">{shortDate(trip.startDate)}</p>
        </div>
        <div>
          <p>Duração</p>
          <p className="mt-1 font-sans text-base font-bold normal-case tracking-normal text-fg">{nights(trip.startDate, trip.endDate)} noites</p>
        </div>
        <div className="text-right">
          <p>A partir de</p>
          <p className="mt-1 font-sans text-base font-bold normal-case tracking-normal text-accent-fg">{brl(trip.price)}</p>
        </div>
      </div>
      {/* picote do "bilhete" */}
      <div aria-hidden className="mx-3 border-t border-dashed border-line" />
      <p className="px-3 pt-3 text-sm text-dim">Saída de {trip.departureCity} · {trip.seatsLeft} vagas restantes →</p>
    </Link>
  );
}

/** Portal: as três temporadas na entrada, cada uma com o que tem aberto agora. */
async function SeasonPortal() {
  const trips = await getTrips();
  if (!trips) return null;
  return (
    <section className="grid gap-4 py-6 md:grid-cols-3">
      {SEASONS.map((s) => {
        const list = trips.filter((t) => t.season === s);
        const next = list[0];
        return (
          <Link key={s} href={`/?season=${s}#viagens`} className="group glass flex flex-col gap-3 p-6 transition duration-500 hover:-translate-y-1 hover:border-accent/60">
            <div className="flex items-center justify-between">
              <span className="font-display text-2xl text-accent-fg">{SEASON_COPY[s].icon}</span>
              <span className="font-mono text-[11px] uppercase tracking-widest text-dim">
                {list.length} {list.length === 1 ? 'viagem' : 'viagens'}
              </span>
            </div>
            <h3 className="text-xl font-bold">{SEASON_COPY[s].title}</h3>
            <p className="text-sm text-dim">{SEASON_COPY[s].text}</p>
            <p className="mt-auto font-mono text-xs text-accent-fg">
              {next ? `próxima: ${next.title} · ${shortDate(next.startDate)}` : 'em breve novas datas'} →
            </p>
          </Link>
        );
      })}
    </section>
  );
}

async function TripList({ searchParams }: { searchParams: Promise<{ season?: string }> }) {
  const { season } = await searchParams;
  const valid = SEASONS.includes(season as Season) ? (season as Season) : undefined;
  const trips = await getTrips();
  const list = trips?.filter((t) => !valid || t.season === valid);

  return (
    <>
      <div className="mb-8 mt-6 flex flex-wrap gap-2">
        {[undefined, ...SEASONS].map((s) => (
          <Link
            key={s ?? 'all'}
            href={s ? `/?season=${s}#viagens` : '/#viagens'}
            scroll={false}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              s === valid ? 'btn-primary' : 'bg-ink-100 text-dim ring-1 ring-brd hover:text-fg'
            }`}
          >
            {s ? SEASON_LABEL[s] : 'Todas'}
          </Link>
        ))}
      </div>
      {!list ? (
        <p className="text-dim">Não foi possível carregar as viagens agora.</p>
      ) : list.length === 0 ? (
        <p className="text-dim">Nenhuma viagem aberta nesta temporada.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((t, i) => (
            <TripCard key={t.id} trip={t} priority={i < 3} />
          ))}
        </div>
      )}
    </>
  );
}

const STEPS = [
  { title: 'Escolha a viagem', text: 'Feriado, férias ou réveillon: o roteiro já vem pronto, com transporte, hospedagem e guia.' },
  { title: 'Garanta a vaga', text: 'Reserve pelo site em um minuto. A vaga fica separada enquanto você acerta o pagamento.' },
  { title: 'Confirme pelo WhatsApp', text: 'A agência confirma o pagamento e você recebe a confirmação na hora, no WhatsApp.' },
  { title: 'Entre no grupo', text: 'O chat da viagem libera na confirmação: conheça a turma antes de embarcar.' },
];

function HowItWorks() {
  return (
    <section id="como-funciona" className="scroll-mt-28 py-16">
      <p className="eyebrow">Como funciona</p>
      <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">Da reserva ao embarque</h2>
      <ol className="mt-10 grid gap-4 md:grid-cols-4">
        {STEPS.map((s, i) => (
          <li key={s.title} className="glass relative p-6">
            <span className="grad font-display text-4xl font-extrabold">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="mt-3 text-lg font-bold">{s.title}</h3>
            <p className="mt-2 text-sm text-dim">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Community() {
  return (
    <section className="grid gap-6 py-12 lg:grid-cols-2">
      <div id="cupido" className="glass relative scroll-mt-28 overflow-hidden p-8">
        <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-c4/20 blur-3xl" />
        <p className="eyebrow !text-c4">Cupido da viagem</p>
        <h2 className="mt-3 text-3xl font-extrabold">Já vimos romance começar no ônibus. 💘</h2>
        <p className="mt-4 text-dim">
          Solteiros confirmados na mesma viagem podem ativar o Cupido e ver quem também está a fim de conhecer alguém.
          Curtida dos dois lados abre um chat privado, só de vocês.
        </p>
        <ul className="mt-6 space-y-2 text-sm text-ink-700">
          <li>✦ Só para solteiros, maiores de idade e confirmados na viagem</li>
          <li>✦ Você escolhe por quem tem interesse — ninguém vê quem você pulou</li>
          <li>✦ Casados participam do chat do grupo; conversa privada não é permitida</li>
        </ul>
      </div>
      <div className="glass relative overflow-hidden p-8">
        <div aria-hidden className="absolute -left-16 -bottom-16 h-56 w-56 rounded-full bg-c1/15 blur-3xl" />
        <p className="eyebrow">Chat do grupo</p>
        <h2 className="mt-3 text-3xl font-extrabold">A turma se conhece antes de embarcar.</h2>
        <p className="mt-4 text-dim">
          Confirmou a reserva, entrou no grupo. Combine o que levar, descubra quem senta do seu lado e receba os avisos do guia em tempo real.
        </p>
        <div className="mt-6 space-y-2">
          {[
            { who: 'Guia Turimo', msg: 'Embarque às 21h no ponto de encontro. Levem casaco! 🧥', me: false },
            { who: 'Você', msg: 'Bora! Alguém mais vai de primeira viagem?', me: true },
            { who: 'Carla', msg: 'Eu! Já separei o protetor 😎', me: false },
          ].map((m) => (
            <div key={m.msg} className={`flex ${m.me ? 'justify-end' : ''}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${m.me ? 'btn-primary' : 'bg-ink-100'}`}>
                {!m.me && <p className="text-xs font-semibold text-accent-fg">{m.who}</p>}
                {m.msg}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
