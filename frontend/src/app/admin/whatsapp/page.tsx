'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { RequireAuth } from '@/components/require-auth';
import { Alert, Badge, Button, Card, Field, Input, PageTitle } from '@/components/ui';
import { api } from '@/lib/api';

export default function AdminWhatsappPage() {
  return <RequireAuth admin>{() => <WhatsappConnection />}</RequireAuth>;
}

type State = 'open' | 'connecting' | 'close' | 'not_found' | 'not_configured';
interface Status {
  provider: 'evolution' | 'meta' | 'log';
  instance: string;
  state: State;
}

const STATE_LABEL: Record<State, { text: string; className: string }> = {
  open: { text: 'Conectado', className: 'bg-emerald-500/15 text-emerald-500' },
  connecting: { text: 'Aguardando leitura do QR', className: 'bg-amber-500/15 text-amber-500' },
  close: { text: 'Desconectado', className: 'bg-ink-100 text-ink-700' },
  not_found: { text: 'Sem número conectado', className: 'bg-ink-100 text-ink-700' },
  not_configured: { text: 'Evolution não configurada', className: 'bg-red-500/15 text-red-500' },
};

const POLL_MS = 4000;

function WhatsappConnection() {
  const [status, setStatus] = useState<Status | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [testPhone, setTestPhone] = useState('');
  const [testMsg, setTestMsg] = useState('');

  // Consulta o estado periodicamente: o QR vira "Conectado" quando o celular lê.
  useEffect(() => {
    let active = true;
    const tick = () =>
      api<Status>('/admin/whatsapp/status')
        .then((s) => {
          if (!active) return;
          setStatus(s);
          if (s.state === 'open') setQr(null);
        })
        .catch((e: Error) => active && setError(e.message));
    tick();
    const id = setInterval(tick, POLL_MS);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  async function run(action: 'connect' | 'disconnect') {
    if (action === 'disconnect' && !confirm('Desconectar o WhatsApp da agência?')) return;
    setBusy(true);
    setError('');
    try {
      const r = await api<{ state: State; qr?: string | null }>(`/admin/whatsapp/${action}`, { json: {} });
      setQr(r.qr ?? null);
      setStatus((s) => (s ? { ...s, state: r.state } : s));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function sendTest(e: React.FormEvent) {
    e.preventDefault();
    setTestMsg('');
    try {
      await api('/admin/whatsapp/test', { json: { phone: testPhone.replace(/\D/g, '') } });
      setTestMsg('Mensagem de teste enviada!');
    } catch (err) {
      setTestMsg((err as Error).message);
    }
  }

  const label = status ? STATE_LABEL[status.state] : null;

  return (
    <>
      <div className="mb-6 flex items-end justify-between gap-4">
        <PageTitle title="WhatsApp da agência" subtitle="Conexão pela Evolution API (QR code)" />
        <Link href="/admin"><Button variant="secondary">Voltar ao painel</Button></Link>
      </div>
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h2 className="font-semibold">Status</h2>
            {label && <Badge className={label.className}>{label.text}</Badge>}
            {status && <span className="text-xs text-ink-500">instância: {status.instance} · envio: {status.provider}</span>}
          </div>

          {status?.provider !== 'evolution' && status && (
            <div className="mb-4">
              <Alert tone="info">O envio está em modo <strong>{status.provider}</strong>. Defina WHATSAPP_PROVIDER=evolution no servidor para as notificações saírem pelo WhatsApp.</Alert>
            </div>
          )}

          {qr ? (
            <div className="flex flex-col items-center gap-3 py-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- QR em data URI, não passa pelo otimizador */}
              <img src={qr} alt="QR code para conectar o WhatsApp" className="h-64 w-64 rounded-xl ring-1 ring-ink-200" />
              <p className="max-w-sm text-center text-sm text-ink-500">
                No celular da agência: WhatsApp → Aparelhos conectados → Conectar aparelho, e leia o código.
              </p>
            </div>
          ) : status?.state === 'open' ? (
            <p className="py-4 text-ink-700">Tudo certo: confirmações de reserva, convites e respostas automáticas estão saindo por este número.</p>
          ) : (
            <p className="py-4 text-ink-500">Clique em conectar para gerar o QR code.</p>
          )}

          <div className="flex gap-2">
            {status?.state !== 'open' && (
              <Button onClick={() => run('connect')} disabled={busy || status?.state === 'not_configured'}>
                {qr ? 'Gerar novo QR' : 'Conectar WhatsApp'}
              </Button>
            )}
            {status?.state === 'open' && <Button variant="danger" onClick={() => run('disconnect')} disabled={busy}>Desconectar</Button>}
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold">Enviar teste</h2>
          <form onSubmit={sendTest} className="flex flex-col gap-3">
            <Field label="WhatsApp" hint="Com DDI e DDD, só números">
              <Input value={testPhone} onChange={(e) => setTestPhone(e.target.value)} placeholder="5531999999999" required />
            </Field>
            <Button type="submit" variant="secondary" disabled={status?.state !== 'open'}>Enviar mensagem de teste</Button>
            {testMsg && <Alert tone={testMsg.includes('enviada') ? 'success' : 'error'}>{testMsg}</Alert>}
          </form>
        </Card>
      </div>
    </>
  );
}
