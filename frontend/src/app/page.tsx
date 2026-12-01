import Link from 'next/link';
import { cache, Suspense } from 'react';
import { CountUp } from '@/components/count-up';
import { Reveal } from '@/components/reveal';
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
  LONG_HOLIDAY: { title: 'Feriados prolongados', text: 'Carnaval, Semana Santa, Tiradentes, Corpus Christi e todos os feriadões do ano.', icon: '🎉' },
  VACATION: { title: 'Férias', text: 'Uma semana inteira de praia, dunas e piscinas naturais em janeiro e julho.', icon: '🏝️' },
  YEAR_END: { title: 'Fim de ano', text: 'Natal iluminado na serra e réveillon com o pé na areia.', icon: '🎆' },
};

const DAY_MS = 86_400_000;
/** Dias até o embarque (renderizado por requisição, dentro do Suspense). */
const daysUntil = (iso: string) => Math.max(0, Math.ceil((Date.parse(iso) - Date.now()) / DAY_MS));

const HERO_WORDS = ['Feriadão,', 'férias', 'e', 'réveillon'];

export default function Home({ searchParams }: PageProps<'/'>) {
  return (
    <>
      <section className="grid items-center gap-12 pb-10 pt-6 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <Reveal>
            <p className="eyebrow">Excursões em grupo saindo de Belo Horizonte</p>
          </Reveal>
          <h1 className="mt-5 text-5xl font-extrabold leading-[1.02] sm:text-7xl">
            {HERO_WORDS.map((w, i) => (
              <span key={w} className="word mr-[0.25em]" style={{ '--i': i } as React.CSSProperties}>
                {w}
              </span>
            ))}
            <span className="word grad" style={{ '--i': HERO_WORDS.length } as React.CSSProperties}>
              com a galera.
            </span>
          </h1>
          <Reveal delay={500}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-dim">
              Roteiros prontos com transporte, hospedagem e guia. Você garante a vaga, conhece a turma no chat do grupo antes de
              embarcar e, se estiver solteiro(a), ainda pode ativar o Cupido da viagem. 💘
            </p>
          </Reveal>
          <Reveal delay={650}>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#viagens" className="btn-primary rounded-2xl px-7 py-3.5 text-base font-bold">Ver próximas viagens</Link>
              {config.whatsapp && (
                <a
                  href={`https://wa.me/${config.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-ripple
                  className="relative overflow-hidden rounded-2xl bg-ink-100 px-7 py-3.5 text-base font-bold ring-1 ring-brd transition hover:bg-ink-200"
                >
                  Chamar no WhatsApp
                </a>
              )}
            </div>
          </Reveal>
          <Suspense fallback={<div className="mt-10 h-16" />}>
            <HeroStats />
          </Suspense>
        </div>
        <Suspense fallback={<div className="glass h-[440px] animate-pulse !rounded-3xl" />}>
          <NextDeparture />
        </Suspense>
      </section>

      <Suspense fallback={null}>
        <DestinationMarquee />
      </Suspense>

      <Suspense fallback={null}>
        <SeasonPortal />
      </Suspense>

      <section id="viagens" className="scroll-mt-28 py-14">
        <Reveal>
          <p className="eyebrow">Catálogo</p>
          <h2 className="mt-3 text-4xl font-extrabold sm:text-5xl">Próximas viagens</h2>
        </Reveal>
        <Suspense fallback={<p className="py-10 text-dim">Carregando viagens…</p>}>
          <TripList searchParams={searchParams as Promise<{ season?: string }>} />
        </Suspense>
      </section>

      <WhyTurimo />
      <HowItWorks />
      <Community />
      <Faq />
      <FinalCta />
    </>
  );
}

async function HeroStats() {
  const trips = await getTrips();
  if (!trips?.length) return null;
  const stats = [
    { value: new Set(trips.map((t) => t.destination)).size, label: 'destinos' },
    { value: 3, label: 'temporadas' },
    { value: trips.reduce((acc, t) => acc + t.seatsLeft, 0), label: 'vagas abertas' },
  ];
  return (
    <Reveal delay={800}>
      <dl className="mt-12 flex gap-10">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse">
            <dt className="text-sm text-dim">{s.label}</dt>
            <dd className="font-display text-4xl font-extrabold text-fg">
              <CountUp value={s.value} />
            </dd>
          </div>
        ))}
      </dl>
    </Reveal>
  );
}

/** "Cartão de embarque" da próxima saída, flutuando. */
async function NextDeparture() {
  const trip = (await getTrips())?.find((t) => t.seatsLeft > 0);
  if (!trip) return null;
  const daysTo = daysUntil(trip.startDate);
  return (
    <Reveal delay={300}>
      <Link href={`/viagens/${trip.id}`} className="float group glass spot relative block overflow-hidden !rounded-[28px] p-3 transition duration-500 hover:border-accent/60">
        <div className="relative h-72 overflow-hidden rounded-[20px]">
          <div className="absolute inset-0 transition duration-1000 group-hover:scale-110">
            <TripCover src={trip.coverUrl} alt={trip.destination} priority sizes="(max-width: 1024px) 100vw, 45vw" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
          <span className="btn-primary absolute left-4 top-4 rounded-full px-3.5 py-1.5 text-sm font-bold">
            ✈ Próximo embarque em {daysTo} dias
          </span>
          <div className="absolute inset-x-5 bottom-4 text-white">
            <p className="font-display text-3xl font-extrabold">{trip.title}</p>
            <p className="text-white/85">{trip.destination}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 px-3 pb-3 pt-5 text-sm text-dim">
          <div>
            <p>Embarque</p>
            <p className="mt-0.5 text-lg font-bold text-fg">{shortDate(trip.startDate)}</p>
          </div>
          <div>
            <p>Duração</p>
            <p className="mt-0.5 text-lg font-bold text-fg">{nights(trip.startDate, trip.endDate)} noites</p>
          </div>
          <div className="text-right">
            <p>A partir de</p>
            <p className="grad mt-0.5 text-lg font-extrabold">{brl(trip.price)}</p>
          </div>
        </div>
        <div aria-hidden className="relative mx-3 border-t-2 border-dashed border-line">
          <span className="absolute -left-6 -top-3 h-6 w-6 rounded-full bg-bg" />
          <span className="absolute -right-6 -top-3 h-6 w-6 rounded-full bg-bg" />
        </div>
        <p className="px-3 pb-1 pt-4 text-dim">
          Saída de {trip.departureCity} · <span className="font-semibold text-fg">{trip.seatsLeft} vagas restantes</span> →
        </p>
      </Link>
    </Reveal>
  );
}

/** Letreiro com todos os destinos, rolando sem parar (pausa ao passar o mouse). */
async function DestinationMarquee() {
  const trips = await getTrips();
  if (!trips?.length) return null;
  const items = trips.map((t) => ({ id: t.id, name: t.destination.split(' - ')[0]! }));
  const loop = [...items, ...items];
  return (
    <div className="marquee -mx-4 overflow-hidden border-y border-line py-5 sm:-mx-6">
      <div className="marquee-track gap-10">
        {loop.map((d, i) => (
          <Link
            key={`${d.id}-${i}`}
            href={`/viagens/${d.id}`}
            aria-hidden={i >= items.length}
            tabIndex={i >= items.length ? -1 : undefined}
            className="flex items-center gap-3 whitespace-nowrap font-display text-2xl font-bold text-dim transition hover:text-fg"
          >
            <span className="grad">✦</span> {d.name}
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Portal: as três temporadas na entrada, cada uma com o que tem aberto agora. */
async function SeasonPortal() {
  const trips = await getTrips();
  if (!trips) return null;
  return (
    <section className="grid gap-5 py-14 md:grid-cols-3">
      {SEASONS.map((s, i) => {
        const list = trips.filter((t) => t.season === s);
        const next = list[0];
        return (
          <Reveal key={s} delay={i * 120}>
            <Link href={`/?season=${s}#viagens`} className="group glass spot flex h-full flex-col gap-3 p-7 transition duration-500 hover:-translate-y-2 hover:border-accent/60">
              <div className="flex items-center justify-between">
                <span className="text-4xl transition duration-500 group-hover:-rotate-12 group-hover:scale-125">{SEASON_COPY[s].icon}</span>
                <span className="rounded-full bg-ink-100 px-3 py-1 text-sm text-dim">
                  {list.length} {list.length === 1 ? 'viagem' : 'viagens'}
                </span>
              </div>
              <h3 className="text-2xl font-bold">{SEASON_COPY[s].title}</h3>
              <p className="text-dim">{SEASON_COPY[s].text}</p>
              <p className="mt-auto pt-2 text-sm font-semibold text-accent-fg">
                {next ? `Próxima: ${next.title} · ${shortDate(next.startDate)}` : 'Novas datas em breve'}{' '}
                <span className="inline-block transition group-hover:translate-x-1">→</span>
              </p>
            </Link>
          </Reveal>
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
      <div className="mb-10 mt-7 flex flex-wrap gap-2">
        {[undefined, ...SEASONS].map((s) => (
          <Link
            key={s ?? 'all'}
            href={s ? `/?season=${s}#viagens` : '/#viagens'}
            scroll={false}
            className={`rounded-full px-5 py-2 font-semibold transition ${s === valid ? 'btn-primary' : 'bg-ink-100 text-dim ring-1 ring-brd hover:text-fg'}`}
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
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((t, i) => (
            <Reveal key={t.id} delay={(i % 3) * 110}>
              <TripCard trip={t} priority={i < 3} />
            </Reveal>
          ))}
        </div>
      )}
    </>
  );
}

const REASONS = [
  { icon: '🚌', title: 'Sai de BH', text: 'Embarque em Belo Horizonte, sem precisar se deslocar para outra cidade.' },
  { icon: '🧭', title: 'Guia do começo ao fim', text: 'Um guia da Turimo acompanha o grupo do embarque até a volta.' },
  { icon: '🛡️', title: 'Seguro-viagem incluso', text: 'Todo pacote já vem com seguro-viagem para você ir tranquilo.' },
  { icon: '💬', title: 'Grupo antes da viagem', text: 'Confirmou, entrou no chat: a turma se conhece antes de embarcar.' },
  { icon: '💘', title: 'Cupido para solteiros', text: 'Quer conhecer alguém? Ative o Cupido e veja quem também está a fim.' },
  { icon: '📲', title: 'Tudo pelo WhatsApp', text: 'Confirmação, avisos e atendimento direto no seu WhatsApp.' },
];

function WhyTurimo() {
  return (
    <section className="py-14">
      <Reveal>
        <p className="eyebrow">Por que a Turimo</p>
        <h2 className="mt-3 max-w-2xl text-4xl font-extrabold sm:text-5xl">
          Você só precisa <span className="grad">fazer a mala.</span>
        </h2>
      </Reveal>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {REASONS.map((r, i) => (
          <Reveal key={r.title} delay={(i % 3) * 110}>
            <div className="group glass spot h-full p-7 transition duration-500 hover:-translate-y-1.5">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-ink-100 text-3xl ring-1 ring-brd transition duration-500 group-hover:rotate-6 group-hover:scale-110">
                {r.icon}
              </span>
              <h3 className="mt-5 text-xl font-bold">{r.title}</h3>
              <p className="mt-2 text-dim">{r.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const STEPS = [
  { title: 'Escolha a viagem', text: 'Feriado, férias ou réveillon: o roteiro já vem pronto, com transporte, hospedagem e guia.' },
  { title: 'Garanta a vaga', text: 'Reserve pelo site em um minuto. A vaga fica separada enquanto você acerta o pagamento.' },
  { title: 'Confirme no WhatsApp', text: 'A agência confirma o pagamento e você recebe a confirmação na hora, no WhatsApp.' },
  { title: 'Entre no grupo', text: 'O chat da viagem libera na confirmação. Agora é só contar os dias.' },
];

function HowItWorks() {
  return (
    <section id="como-funciona" className="scroll-mt-28 py-14">
      <Reveal>
        <p className="eyebrow">Como funciona</p>
        <h2 className="mt-3 text-4xl font-extrabold sm:text-5xl">Da reserva ao embarque</h2>
      </Reveal>
      <ol className="relative mt-12 grid gap-5 md:grid-cols-4">
        <span aria-hidden className="absolute left-0 right-0 top-9 hidden h-0.5 bg-gradient-to-r from-c1 via-c2 to-c3 opacity-40 md:block" />
        {STEPS.map((s, i) => (
          <Reveal key={s.title} as="li" delay={i * 140}>
            <div className="glass spot relative h-full p-7">
              <span className="btn-primary grid h-12 w-12 place-items-center rounded-2xl font-display text-xl font-extrabold">{i + 1}</span>
              <h3 className="mt-5 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-dim">{s.text}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

function Community() {
  const chat = [
    { who: 'Guia Turimo', msg: 'Embarque às 21h no ponto de encontro. Levem casaco! 🧥', me: false },
    { who: 'Você', msg: 'Bora! Alguém mais vai de primeira viagem?', me: true },
    { who: 'Carla', msg: 'Eu! Já separei o protetor 😎', me: false },
  ];
  return (
    <section className="grid gap-6 py-14 lg:grid-cols-2">
      <Reveal>
        <div id="cupido" className="glass spot relative h-full scroll-mt-28 overflow-hidden p-9">
          <div aria-hidden className="absolute -right-20 -top-20 h-64 w-64 animate-pulse rounded-full bg-c3/25 blur-3xl" />
          <p className="eyebrow !text-c3">Cupido da viagem</p>
          <h2 className="mt-4 text-4xl font-extrabold">Já vimos romance começar no ônibus. 💘</h2>
          <p className="mt-4 text-lg text-dim">
            Solteiros confirmados na mesma viagem podem ativar o Cupido e ver quem também quer conhecer alguém. Curtida dos dois
            lados abre um chat privado, só de vocês.
          </p>
          <ul className="mt-6 space-y-3 text-ink-700">
            <li>✦ Só para solteiros, maiores de idade e confirmados na viagem</li>
            <li>✦ Ninguém fica sabendo de quem você pulou</li>
            <li>✦ Casados participam do chat do grupo; conversa privada não é permitida</li>
          </ul>
        </div>
      </Reveal>
      <Reveal delay={150}>
        <div className="glass spot relative h-full overflow-hidden p-9">
          <div aria-hidden className="absolute -bottom-20 -left-20 h-64 w-64 animate-pulse rounded-full bg-c1/20 blur-3xl" />
          <p className="eyebrow">Chat do grupo</p>
          <h2 className="mt-4 text-4xl font-extrabold">A turma se conhece antes de embarcar.</h2>
          <p className="mt-4 text-lg text-dim">
            Confirmou a reserva, entrou no grupo. Combine o que levar, descubra quem senta do seu lado e receba os avisos do guia na hora.
          </p>
          <div className="mt-7 space-y-3">
            {chat.map((m, i) => (
              <Reveal key={m.msg} delay={300 + i * 350}>
                <div className={`flex ${m.me ? 'justify-end' : ''}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${m.me ? 'btn-primary rounded-br-md' : 'rounded-bl-md bg-ink-100'}`}>
                    {!m.me && <p className="text-xs font-bold text-accent-fg">{m.who}</p>}
                    {m.msg}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

const FAQ = [
  { q: 'Como faço para reservar?', a: 'Crie sua conta, escolha a viagem e clique em “Quero minha vaga”. A reserva fica pendente até a agência confirmar o pagamento com você pelo WhatsApp.' },
  { q: 'Quando entro no chat do grupo?', a: 'Assim que a agência confirma seu pagamento. Você recebe o aviso no WhatsApp e o chat aparece em “Chat” no site.' },
  { q: 'Como funciona o Cupido?', a: 'É opcional e só para solteiros maiores de idade, confirmados na mesma viagem. Você ativa em “Minha conta”, curte quem quiser e, se a curtida for dos dois lados, abre um chat privado.' },
  { q: 'Sou casado(a). Posso viajar?', a: 'Claro! Você participa de tudo, inclusive do chat do grupo. Só o Cupido e as conversas privadas ficam de fora.' },
  { q: 'Posso chamar amigos?', a: 'Pode e deve. Na página da viagem, use “Convide alguém”: a pessoa recebe o convite com o link direto no WhatsApp.' },
  { q: 'E se eu precisar cancelar?', a: 'Você cancela em “Minha conta”. Se a reserva já estava confirmada, a vaga volta para a venda e a agência fala com você sobre os valores.' },
];

function Faq() {
  return (
    <section className="grid gap-10 py-14 lg:grid-cols-[1fr_1.4fr]">
      <Reveal>
        <p className="eyebrow">Dúvidas</p>
        <h2 className="mt-3 text-4xl font-extrabold sm:text-5xl">Perguntas frequentes</h2>
        <p className="mt-4 text-lg text-dim">Não achou o que procurava? Chama a gente no WhatsApp que a resposta vem rapidinho.</p>
      </Reveal>
      <div className="flex flex-col gap-3">
        {FAQ.map((f, i) => (
          <Reveal key={f.q} delay={i * 70}>
            <details className="faq glass px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                {f.q}
                <span className="plus grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink-100 text-xl text-accent-fg">+</span>
              </summary>
              <p className="faq-body mt-3 text-dim">{f.a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <Reveal>
      <section className="relative my-10 overflow-hidden rounded-[32px] p-10 text-center sm:p-16" style={{ background: 'var(--btn-bg)' }}>
        <div aria-hidden className="absolute -left-10 -top-10 h-56 w-56 animate-pulse rounded-full bg-white/25 blur-3xl" />
        <div aria-hidden className="absolute -bottom-16 -right-10 h-64 w-64 animate-pulse rounded-full bg-black/20 blur-3xl [animation-delay:1s]" />
        <h2 className="relative text-4xl font-extrabold text-[#1b0b06] sm:text-6xl">O próximo feriadão já tem roteiro.</h2>
        <p className="relative mx-auto mt-4 max-w-xl text-lg text-[#1b0b06]/80">Garanta sua vaga antes que o ônibus lote.</p>
        <Link
          href="#viagens"
          data-ripple
          className="relative mt-8 inline-block overflow-hidden rounded-2xl bg-[#1b0b06] px-8 py-4 text-lg font-bold text-white transition duration-300 hover:scale-105"
        >
          Escolher minha viagem →
        </Link>
      </section>
    </Reveal>
  );
}
