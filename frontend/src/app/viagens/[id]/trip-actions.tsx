'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { Alert, Button, Field, Input } from '@/components/ui';
import { api } from '@/lib/api';
import { BOOKING_LABEL } from '@/lib/format';
import type { Booking, Trip } from '@/lib/types';

export function TripActions({ trip }: { trip: Trip }) {
  const { user } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const inviteToken = useSearchParams().get('convite');

  useEffect(() => {
    if (!user) return;
    api<Booking[]>('/me/bookings')
      .then((list) => setBooking(list.find((b) => b.trip.id === trip.id && b.status !== 'CANCELLED') ?? null))
      .catch(() => {});
  }, [user, trip.id]);

  if (!user) {
    return (
      <Link href={`/entrar?next=/viagens/${trip.id}`} className="mt-5 block">
        <Button className="w-full">Entrar para reservar</Button>
      </Link>
    );
  }

  async function reserve() {
    setBusy(true);
    setError('');
    try {
      setBooking(await api<Booking>(`/trips/${trip.id}/bookings`, { json: {} }));
      if (inviteToken) await api(`/invites/${inviteToken}/accept`, { json: {} }).catch(() => {});
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-5 flex flex-col gap-4">
      {error && <Alert>{error}</Alert>}
      {booking ? (
        <Alert tone={booking.status === 'CONFIRMED' ? 'success' : 'info'}>
          Sua reserva: <strong>{BOOKING_LABEL[booking.status]}</strong>
          {booking.status === 'PENDING' && <> — a agência vai te chamar no WhatsApp para o pagamento.</>}
        </Alert>
      ) : (
        <Button onClick={reserve} disabled={busy || trip.seatsLeft <= 0}>
          {trip.seatsLeft <= 0 ? 'Esgotada' : 'Quero minha vaga'}
        </Button>
      )}

      {booking?.status === 'CONFIRMED' && (
        <div className="flex flex-col gap-2">
          <Link href="/chat"><Button variant="secondary" className="w-full">Abrir chat do grupo</Button></Link>
          {user.maritalStatus === 'SINGLE' && (
            <Link href={`/cupido/${trip.id}`}><Button variant="romance" className="w-full">💘 Cupido da viagem</Button></Link>
          )}
        </div>
      )}

      <InviteForm tripId={trip.id} />
    </div>
  );
}

function InviteForm({ tripId }: { tripId: string }) {
  const [phone, setPhone] = useState('');
  const [msg, setMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    try {
      const r = await api<{ link: string }>(`/trips/${tripId}/invites`, { json: { phone: phone.replace(/\D/g, '') } });
      setMsg({ tone: 'success', text: `Convite enviado pelo WhatsApp! Link: ${r.link}` });
      setPhone('');
    } catch (err) {
      setMsg({ tone: 'error', text: (err as Error).message });
    }
  }

  return (
    <form onSubmit={send} className="flex flex-col gap-2 border-t border-ink-100 pt-4">
      <Field label="Convide alguém" hint="WhatsApp com DDI e DDD. Ex: 5531999999999">
        <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="55 31 9 9999-9999" required />
      </Field>
      <Button variant="secondary" type="submit">Enviar convite</Button>
      {msg && <Alert tone={msg.tone}><span className="break-all">{msg.text}</span></Alert>}
    </form>
  );
}
