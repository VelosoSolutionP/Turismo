/** Mensagem recebida, no formato canônico (independe do provedor). */
export interface IncomingMessage {
  externalId: string;
  fromPhone: string;
  text: string | null;
  raw: unknown;
}

const digits = (s: string) => s.replace(/\D/g, '');

/* ---------- Meta (Cloud API) ---------- */
export interface MetaWebhookPayload {
  entry?: { changes?: { value?: { messages?: { id: string; from: string; type: string; text?: { body: string } }[] } }[] }[];
}

export function parseMeta(payload: MetaWebhookPayload): IncomingMessage[] {
  const messages = payload.entry?.flatMap((e) => e.changes?.flatMap((c) => c.value?.messages ?? []) ?? []) ?? [];
  return messages.map((m) => ({
    externalId: m.id,
    fromPhone: digits(m.from),
    text: m.type === 'text' ? (m.text?.body ?? '') : null,
    raw: m,
  }));
}

/* ---------- Evolution API v2 (evento messages.upsert) ---------- */
interface EvolutionMessageData {
  key?: { id?: string; remoteJid?: string; remoteJidAlt?: string; senderPn?: string; fromMe?: boolean };
  message?: {
    conversation?: string;
    extendedTextMessage?: { text?: string };
    imageMessage?: { caption?: string };
    videoMessage?: { caption?: string };
  };
}
export interface EvolutionWebhookPayload {
  event?: string;
  instance?: string;
  data?: EvolutionMessageData | EvolutionMessageData[];
}

const PHONE_JID = /@s\.whatsapp\.net$/;

export function parseEvolution(payload: EvolutionWebhookPayload, instance: string): IncomingMessage[] {
  const event = String(payload.event ?? '').toLowerCase().replaceAll('_', '.');
  if (event !== 'messages.upsert') return [];
  if (payload.instance && payload.instance !== instance) return [];

  const items = Array.isArray(payload.data) ? payload.data : payload.data ? [payload.data] : [];
  return items.flatMap((d) => {
    const key = d.key ?? {};
    if (key.fromMe || !key.id) return []; // eco do que nós enviamos
    if (String(key.remoteJid ?? '').endsWith('@g.us')) return []; // grupos ficam de fora
    // WhatsApp novo pode endereçar por LID (@lid); o telefone real vem em remoteJidAlt/senderPn.
    const phoneJid = [key.remoteJid, key.remoteJidAlt, key.senderPn].find((j) => PHONE_JID.test(String(j ?? '')));
    if (!phoneJid) return [];
    const m = d.message ?? {};
    const text = m.conversation ?? m.extendedTextMessage?.text ?? m.imageMessage?.caption ?? m.videoMessage?.caption ?? null;
    return [{ externalId: key.id, fromPhone: digits(phoneJid.split('@')[0]!), text, raw: d }];
  });
}
