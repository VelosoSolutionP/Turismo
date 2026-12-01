'use client';
import { useEffect, useState } from 'react';
import { RequireAuth } from '@/components/require-auth';
import { SeasonBadge } from '@/components/season-badge';
import { Alert, Badge, Button, Card, Field, Input, PageTitle, Select, Textarea } from '@/components/ui';
import { api } from '@/lib/api';
import { brl, date } from '@/lib/format';
import type { Trip, TripStatus } from '@/lib/types';

export default function AdminTripsPage() {
  return <RequireAuth admin>{() => <AdminTrips />}</RequireAuth>;
}

const STATUS_LABEL: Record<TripStatus, string> = { DRAFT: 'Rascunho', PUBLISHED: 'Publicada', CLOSED: 'Encerrada', CANCELLED: 'Cancelada' };

function AdminTrips() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [error, setError] = useState('');

  const load = () => api<Trip[]>('/admin/trips').then(setTrips).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    try {
      await api('/admin/trips', {
        json: { ...f, price: Number(f.price), capacity: Number(f.capacity), coverUrl: f.coverUrl || null },
      });
      form.reset();
      setError('');
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function setStatus(id: string, status: TripStatus) {
    await api(`/admin/trips/${id}`, { method: 'PATCH', json: { status } });
    load();
  }

  return (
    <>
      <PageTitle title="Viagens" subtitle="Cadastre e publique os pacotes" />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-3">
          {trips.map((t) => (
            <Card key={t.id} className="flex flex-wrap items-center gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2"><SeasonBadge season={t.season} /><Badge className="bg-ink-100 text-ink-700">{STATUS_LABEL[t.status]}</Badge></div>
                <p className="mt-1 font-semibold">{t.title}</p>
                <p className="text-sm text-ink-500">{date(t.startDate)} a {date(t.endDate)} · {brl(t.price)} · {t.seatsTaken}/{t.capacity} lugares</p>
              </div>
              {t.status === 'DRAFT' && <Button onClick={() => setStatus(t.id, 'PUBLISHED')}>Publicar</Button>}
              {t.status === 'PUBLISHED' && <Button variant="secondary" onClick={() => setStatus(t.id, 'CLOSED')}>Encerrar vendas</Button>}
            </Card>
          ))}
        </div>
        <Card>
          <h2 className="mb-4 font-semibold">Nova viagem</h2>
          <form onSubmit={create} className="flex flex-col gap-3">
            {error && <Alert>{error}</Alert>}
            <Field label="Título"><Input name="title" required /></Field>
            <Field label="Destino"><Input name="destination" required /></Field>
            <Field label="Temporada">
              <Select name="season" defaultValue="LONG_HOLIDAY">
                <option value="LONG_HOLIDAY">Feriado prolongado</option>
                <option value="VACATION">Férias</option>
                <option value="YEAR_END">Fim de ano</option>
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Ida"><Input name="startDate" type="date" required /></Field>
              <Field label="Volta"><Input name="endDate" type="date" required /></Field>
              <Field label="Preço (R$)"><Input name="price" type="number" min={0} step="0.01" required /></Field>
              <Field label="Lugares"><Input name="capacity" type="number" min={1} required /></Field>
            </div>
            <Field label="Foto de capa (URL)"><Input name="coverUrl" type="url" /></Field>
            <Field label="Descrição"><Textarea name="description" rows={4} minLength={10} required /></Field>
            <Field label="Status">
              <Select name="status" defaultValue="DRAFT">
                <option value="DRAFT">Rascunho</option>
                <option value="PUBLISHED">Publicar já</option>
              </Select>
            </Field>
            <Button type="submit">Cadastrar</Button>
          </form>
        </Card>
      </div>
    </>
  );
}
