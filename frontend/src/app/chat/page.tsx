'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { RequireAuth } from '@/components/require-auth';
import { Alert, Button, Card, Input, PageTitle } from '@/components/ui';
import { api } from '@/lib/api';
import { time } from '@/lib/format';
import { getSocket } from '@/lib/socket';
import type { ChatMessage, ConversationSummary, User } from '@/lib/types';

export default function ChatPage() {
  return <RequireAuth>{(user) => <Chat user={user} />}</RequireAuth>;
}

const titleOf = (c: ConversationSummary) => (c.type === 'ROMANCE' ? `💘 ${c.partner?.name ?? 'Match'}` : `👥 ${c.trip.title}`);

function Chat({ user }: { user: User }) {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const load = useCallback(() => {
    api<ConversationSummary[]>('/me/conversations').then((list) => {
      setConversations(list);
      setActiveId((id) => id ?? list[0]?.id ?? null);
    });
  }, []);

  useEffect(() => {
    load();
    const socket = getSocket();
    // novo match ou nova confirmação de reserva => recarrega a lista
    socket?.on('romance:match', load);
    socket?.on('booking:confirmed', load);
    return () => {
      socket?.off('romance:match', load);
      socket?.off('booking:confirmed', load);
    };
  }, [load]);

  const active = conversations.find((c) => c.id === activeId) ?? null;

  return (
    <>
      <PageTitle title="Chat" subtitle="Grupo da viagem e seus matches do Cupido" />
      {conversations.length === 0 ? (
        <Card><p className="text-ink-500">O chat do grupo libera quando sua reserva é confirmada.</p></Card>
      ) : (
        <div className="grid h-[70vh] gap-4 md:grid-cols-[280px_1fr]">
          <Card className="overflow-y-auto p-2">
            {conversations.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveId(c.id)}
                className={`w-full rounded-xl px-3 py-2.5 text-left ${c.id === activeId ? 'bg-sea-50 ring-1 ring-sea-200' : 'hover:bg-ink-50'}`}
              >
                <p className="truncate text-sm font-semibold">{titleOf(c)}</p>
                <p className="truncate text-xs text-ink-500">{c.lastMessage?.body ?? c.trip.title}</p>
              </button>
            ))}
          </Card>
          {active && <ConversationView key={active.id} conversation={active} user={user} />}
        </div>
      )}
    </>
  );
}

function ConversationView({ conversation, user }: { conversation: ConversationSummary; user: User }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const bottom = useRef<HTMLDivElement>(null);
  const blocked = conversation.type === 'ROMANCE' && user.maritalStatus !== 'SINGLE';

  useEffect(() => {
    api<{ items: ChatMessage[] }>(`/conversations/${conversation.id}/messages`).then((r) => setMessages(r.items));
    const socket = getSocket();
    const onMessage = (m: ChatMessage) => {
      if (m.conversationId === conversation.id) setMessages((list) => (list.some((x) => x.id === m.id) ? list : [...list, m]));
    };
    socket?.on('chat:message', onMessage);
    return () => {
      socket?.off('chat:message', onMessage);
    };
  }, [conversation.id]);

  useEffect(() => {
    // chaves: scrollIntoView pode retornar Promise e o efeito não pode devolver nada além de cleanup
    bottom.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText('');
    getSocket()?.emit('chat:send', { conversationId: conversation.id, body }, (r: { ok: boolean; error?: string }) => {
      setError(r.ok ? '' : (r.error ?? 'Erro ao enviar'));
    });
  }

  return (
    <Card className="flex min-h-0 flex-col p-0">
      <div className="border-b border-ink-100 px-5 py-3 font-semibold">{titleOf(conversation)}</div>
      <div className="flex-1 space-y-2 overflow-y-auto px-5 py-4">
        {messages.map((m) => {
          const mine = m.sender.id === user.id;
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm ${mine ? 'bg-sea-600 text-white' : 'bg-ink-100'}`}>
                {!mine && conversation.type === 'GROUP' && <p className="text-xs font-semibold text-sea-700">{m.sender.name}</p>}
                <p className="whitespace-pre-wrap break-words">{m.body}</p>
                <p className={`mt-0.5 text-right text-[10px] ${mine ? 'text-white/70' : 'text-ink-500'}`}>{time(m.createdAt)}</p>
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-ink-100 p-3">
        {error && <div className="absolute"><Alert>{error}</Alert></div>}
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder={blocked ? 'Conversa privada indisponível' : 'Mensagem'} maxLength={2000} disabled={blocked} />
        <Button type="submit" disabled={blocked}>Enviar</Button>
      </form>
    </Card>
  );
}
