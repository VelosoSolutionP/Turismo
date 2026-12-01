'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { RequireAuth } from '@/components/require-auth';
import { Alert, Badge, Button, Card, Field, Input, PageTitle, Select, Textarea } from '@/components/ui';
import { api } from '@/lib/api';
import { BOOKING_LABEL, brl, date } from '@/lib/format';
import type { Booking, User } from '@/lib/types';

export default function AccountPage() {
  return <RequireAuth>{(user) => <Account user={user} />}</RequireAuth>;
}

function Account({ user }: { user: User }) {
  const { setUser } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [msg, setMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [married, setMarried] = useState(user.maritalStatus === 'MARRIED');

  useEffect(() => {
    api<Booking[]>('/me/bookings').then(setBookings).catch(() => {});
  }, []);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      const updated = await api<User>('/me', {
        method: 'PATCH',
        json: {
          name: f.get('name'),
          phone: (f.get('phone') as string).replace(/\D/g, '') || null,
          bio: (f.get('bio') as string) || null,
          maritalStatus: f.get('maritalStatus'),
          interestedIn: (f.get('interestedIn') as string) || null,
          cupidOptIn: !married && f.get('cupidOptIn') === 'on',
        },
      });
      setUser(updated);
      setMsg({ tone: 'success', text: 'Perfil atualizado!' });
    } catch (err) {
      setMsg({ tone: 'error', text: (err as Error).message });
    }
  }

  async function cancel(id: string) {
    if (!confirm('Cancelar esta reserva?')) return;
    const b = await api<Booking>(`/bookings/${id}/cancel`, { json: {} });
    setBookings((list) => list.map((x) => (x.id === id ? b : x)));
  }

  return (
    <>
      <PageTitle title={`Olá, ${user.name.split(' ')[0]}!`} subtitle="Suas reservas e seu perfil" />
      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        <section className="flex flex-col gap-3">
          <h2 className="font-semibold">Minhas reservas</h2>
          {bookings.length === 0 && (
            <Card><p className="text-ink-500">Nenhuma reserva ainda. <Link href="/" className="font-semibold text-sea-700">Ver viagens</Link></p></Card>
          )}
          {bookings.map((b) => (
            <Card key={b.id} className="flex flex-wrap items-center gap-3">
              <div className="flex-1">
                <Link href={`/viagens/${b.trip.id}`} className="font-semibold hover:text-sea-700">{b.trip.title}</Link>
                <p className="text-sm text-ink-500">{date(b.trip.startDate)} a {date(b.trip.endDate)} · {brl(b.amount)}</p>
              </div>
              <Badge className={b.status === 'CONFIRMED' ? 'bg-emerald-500/15 text-emerald-500' : b.status === 'PENDING' ? 'bg-amber-500/15 text-amber-500' : 'bg-ink-100 text-ink-500'}>
                {BOOKING_LABEL[b.status]}
              </Badge>
              {b.status === 'CONFIRMED' && user.maritalStatus === 'SINGLE' && user.cupidOptIn && (
                <Link href={`/cupido/${b.trip.id}`}><Button variant="romance">💘 Cupido</Button></Link>
              )}
              {b.status !== 'CANCELLED' && <Button variant="ghost" onClick={() => cancel(b.id)}>Cancelar</Button>}
            </Card>
          ))}
        </section>

        <Card>
          <h2 className="mb-4 font-semibold">Meu perfil</h2>
          <form onSubmit={save} className="flex flex-col gap-4">
            {msg && <Alert tone={msg.tone}>{msg.text}</Alert>}
            <Field label="Nome"><Input name="name" defaultValue={user.name} required /></Field>
            <Field label="WhatsApp"><Input name="phone" defaultValue={user.phone ?? ''} placeholder="5531999999999" /></Field>
            <Field label="Estado civil">
              <Select name="maritalStatus" defaultValue={user.maritalStatus} onChange={(e) => setMarried(e.target.value === 'MARRIED')}>
                <option value="SINGLE">Solteiro(a)</option>
                <option value="MARRIED">Casado(a)</option>
              </Select>
            </Field>
            {married ? (
              <Alert tone="info">Casados usam o chat do grupo da viagem. Cupido e conversas privadas são só para solteiros.</Alert>
            ) : (
              <div className="flex flex-col gap-4 rounded-xl bg-c4/10 p-4 ring-1 ring-c4/25">
                <label className="flex items-center gap-2 text-sm font-semibold text-c4">
                  <input type="checkbox" name="cupidOptIn" defaultChecked={user.cupidOptIn} className="h-4 w-4 accent-[var(--c4)]" />
                  💘 Ativar o Cupido nas minhas viagens
                </label>
                <Field label="Tenho interesse em">
                  <Select name="interestedIn" defaultValue={user.interestedIn ?? ''}>
                    <option value="">Qualquer pessoa</option>
                    <option value="FEMALE">Mulheres</option>
                    <option value="MALE">Homens</option>
                    <option value="OTHER">Outro</option>
                  </Select>
                </Field>
                <Field label="Bio"><Textarea name="bio" defaultValue={user.bio ?? ''} maxLength={500} rows={3} /></Field>
              </div>
            )}
            <Button type="submit">Salvar</Button>
          </form>
        </Card>
      </div>
    </>
  );
}
