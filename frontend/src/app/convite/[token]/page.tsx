import { Suspense } from 'react';
import Link from 'next/link';
import { Alert, Button, Card, Loading } from '@/components/ui';
import { serverApi } from '@/lib/api';
import { brl, date } from '@/lib/format';

interface InviteView {
  status: 'PENDING' | 'ACCEPTED' | 'EXPIRED';
  sender: { name: string };
  trip: { id: string; title: string; destination: string; startDate: string; endDate: string; price: number };
}

async function Invite({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invite = await serverApi<InviteView>(`/invites/${token}`);
  if (!invite) return <Alert>Convite não encontrado.</Alert>;

  return (
    <Card className="mx-auto max-w-lg text-center">
      <p className="text-5xl">✈️</p>
      <h1 className="mt-3 text-2xl font-bold">{invite.sender.name} te chamou pra viajar!</h1>
      <p className="mt-4 text-lg font-semibold">{invite.trip.title}</p>
      <p className="text-ink-500">
        {invite.trip.destination} · {date(invite.trip.startDate)} a {date(invite.trip.endDate)} · {brl(invite.trip.price)}
      </p>
      {invite.status === 'EXPIRED' ? (
        <div className="mt-6"><Alert>Este convite expirou, mas a viagem pode ainda ter vagas.</Alert></div>
      ) : null}
      <Link href={`/viagens/${invite.trip.id}?convite=${token}`} className="mt-6 inline-block">
        <Button>Ver viagem e reservar</Button>
      </Link>
    </Card>
  );
}

export default function InvitePage({ params }: PageProps<'/convite/[token]'>) {
  return (
    <Suspense fallback={<Loading />}>
      <Invite params={params} />
    </Suspense>
  );
}
