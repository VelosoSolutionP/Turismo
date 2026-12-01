'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { RequireAuth } from '@/components/require-auth';
import { Alert, Button, Card, Loading, PageTitle } from '@/components/ui';
import { api } from '@/lib/api';
import type { Candidate } from '@/lib/types';

export default function CupidPage() {
  return (
    <Suspense fallback={<Loading />}>
      <RequireAuth>{() => <Cupid />}</RequireAuth>
    </Suspense>
  );
}

function Cupid() {
  const { tripId } = useParams<{ tripId: string }>();
  const [candidates, setCandidates] = useState<Candidate[] | null>(null);
  const [error, setError] = useState('');
  const [match, setMatch] = useState<string | null>(null);

  useEffect(() => {
    api<Candidate[]>(`/trips/${tripId}/cupid/candidates`).then(setCandidates).catch((e) => setError(e.message));
  }, [tripId]);

  async function like(c: Candidate) {
    try {
      const r = await api<{ matched: boolean }>(`/trips/${tripId}/cupid/likes`, { json: { toId: c.id } });
      setCandidates((list) => list?.filter((x) => x.id !== c.id) ?? null);
      if (r.matched) setMatch(c.name);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const skip = (c: Candidate) => setCandidates((list) => list?.filter((x) => x.id !== c.id) ?? null);

  return (
    <>
      <PageTitle title="💘 Cupido da viagem" subtitle="Só solteiros confirmados nesta viagem. Se a curtida for recíproca, abre um chat privado." />
      {error && <Alert>{error} — <Link href="/conta" className="font-semibold underline">ajustar perfil</Link></Alert>}
      {match && (
        <div className="mb-6">
          <Alert tone="success">
            Deu match com <strong>{match}</strong>! <Link href="/chat" className="font-semibold underline">Abrir conversa</Link>
          </Alert>
        </div>
      )}
      {!error && candidates === null && <Loading />}
      {candidates?.length === 0 && <Card><p className="text-ink-500">Ninguém novo por aqui ainda. Volte mais perto da viagem!</p></Card>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {candidates?.map((c) => (
          <Card key={c.id} className="flex flex-col gap-3">
            <div className="flex h-24 items-center justify-center rounded-xl bg-gradient-to-br from-rose-100 to-sunset-500/20 text-4xl font-bold text-rose-500">
              {c.name[0]}
            </div>
            <div>
              <p className="text-lg font-semibold">{c.name}, {c.age}</p>
              {c.bio && <p className="text-sm text-ink-500">{c.bio}</p>}
            </div>
            <div className="mt-auto flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => skip(c)}>Pular</Button>
              <Button variant="romance" className="flex-1" onClick={() => like(c)}>Curtir</Button>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
