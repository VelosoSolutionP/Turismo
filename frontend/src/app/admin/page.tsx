'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BarList, ColumnChart, StatTile } from '@/components/bi-charts';
import { RequireAuth } from '@/components/require-auth';
import { Alert, Button, Card, Field, Input, PageTitle } from '@/components/ui';
import { api } from '@/lib/api';
import { BOOKING_LABEL, brl, date, pct, plural, SEASON_LABEL } from '@/lib/format';
import type { BiOverview, Booking } from '@/lib/types';

export default function AdminPage() {
  return <RequireAuth admin>{() => <Dashboard />}</RequireAuth>;
}

const isoDay = (d: Date) => d.toISOString().slice(0, 10);
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const monthLabel = (ym: string) => `${MONTHS[Number(ym.slice(5, 7)) - 1]}/${ym.slice(2, 4)}`;

function Dashboard() {
  const [from, setFrom] = useState(() => isoDay(new Date(Date.now() - 365 * 86_400_000)));
  const [to, setTo] = useState(() => isoDay(new Date()));
  const [version, setVersion] = useState(0); // incrementa para recarregar
  const [bi, setBi] = useState<BiOverview | null>(null);
  const [pending, setPending] = useState<Booking[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const end = isoDay(new Date(new Date(to).getTime() + 86_400_000)); // "até" inclusivo
    Promise.all([
      api<BiOverview>(`/admin/bi/overview?from=${from}&to=${end}`),
      api<Booking[]>('/admin/bookings?status=PENDING'),
    ])
      .then(([overview, bookings]) => {
        if (!active) return;
        setBi(overview);
        setPending(bookings);
      })
      .catch((e: Error) => setError(e.message));
    return () => {
      active = false;
    };
  }, [from, to, version]);

  async function confirmBooking(id: string) {
    try {
      await api(`/admin/bookings/${id}/confirm`, { json: {} });
      setVersion((v) => v + 1);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <PageTitle title="Painel da agência" subtitle="Vendas, ocupação e comunidade" />
        <div className="flex flex-wrap items-end gap-2">
          <Field label="De"><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
          <Field label="Até"><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></Field>
          <Link href="/admin/viagens"><Button variant="secondary">Gerenciar viagens</Button></Link>
          <Link href="/admin/whatsapp"><Button variant="secondary">WhatsApp</Button></Link>
        </div>
      </div>
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}

      <Card className="mb-6">
        <h2 className="mb-3 font-semibold">Reservas aguardando pagamento ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="text-sm text-ink-500">Nenhuma reserva pendente.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-ink-500">
                <tr><th className="py-2">Viajante</th><th>WhatsApp</th><th>Viagem</th><th>Valor</th><th>Pedido em</th><th /></tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {pending.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2.5 font-medium">{b.user.name}</td>
                    <td>{b.user.phone ? <a className="text-sea-700 underline" href={`https://wa.me/${b.user.phone}`} target="_blank" rel="noopener noreferrer">{b.user.phone}</a> : '—'}</td>
                    <td>{b.trip.title}</td>
                    <td className="tabular-nums">{brl(b.amount)}</td>
                    <td>{date(b.createdAt)}</td>
                    <td className="text-right"><Button onClick={() => confirmBooking(b.id)}>Confirmar pagamento</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {bi && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatTile label="Receita confirmada" value={brl(bi.kpis.revenue)} hint={plural(bi.kpis.confirmedBookings, 'reserva', 'reservas')} />
            <StatTile label="Ticket médio" value={brl(bi.kpis.averageTicket)} />
            <StatTile label="Conversão" value={pct(bi.kpis.conversionRate)} hint="pedidos → confirmados" />
            <StatTile label="Novos viajantes" value={String(bi.kpis.newTravelers)} />
            <StatTile label="Pendentes" value={String(bi.bookingsByStatus.PENDING)} hint={BOOKING_LABEL.PENDING} />
            <StatTile label="Cancelamentos" value={String(bi.bookingsByStatus.CANCELLED)} />
            <StatTile label="Convites" value={String(bi.kpis.invitesSent)} hint={`${bi.kpis.invitesAccepted} aceitos`} />
            <StatTile label="Matches do Cupido 💘" value={String(bi.kpis.romanceMatches)} hint={`${bi.travelersByMaritalStatus.SINGLE} solteiros · ${bi.travelersByMaritalStatus.MARRIED} casados`} />
          </div>

          <div className="mb-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
            <Card>
              <h2 className="mb-2 font-semibold">Receita confirmada por mês</h2>
              <ColumnChart
                format={brl}
                data={bi.revenueByMonth.map((m) => ({ label: monthLabel(m.month), value: m.revenue, detail: plural(m.bookings, 'reserva', 'reservas') }))}
              />
              <div className="h-6" />
            </Card>
            <Card>
              <h2 className="mb-4 font-semibold">Receita por temporada</h2>
              <BarList
                format={brl}
                data={bi.revenueBySeason.map((s) => ({ label: SEASON_LABEL[s.season], value: s.revenue, detail: plural(s.bookings, 'reserva', 'reservas') }))}
              />
            </Card>
          </div>

          <Card>
            <h2 className="mb-4 font-semibold">Ocupação das próximas viagens</h2>
            <BarList
              format={pct}
              max={1}
              data={bi.occupancy.map((t) => ({
                label: `${t.title} · ${date(t.startDate)}`,
                value: t.occupancyRate,
                detail: `${t.seatsTaken} de ${t.capacity} lugares · ${SEASON_LABEL[t.season]}`,
              }))}
            />
          </Card>
        </>
      )}
    </>
  );
}
