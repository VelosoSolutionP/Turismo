import type { FastifyInstance } from 'fastify';
import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { redis } from './redis.js';
import { env } from '../config/env.js';
import type { AuthUser } from '../shared/auth.js';

/** Porta de saída para eventos em tempo real (desacopla os módulos do Socket.IO). */
export interface RealtimePublisher {
  toUser(userId: string, event: string, payload: unknown): void;
  toConversation(conversationId: string, event: string, payload: unknown): void;
  joinConversation(userId: string, conversationId: string): void;
}

export const rooms = {
  user: (id: string) => `user:${id}`,
  conversation: (id: string) => `conv:${id}`,
};

let io: Server | null = null;

export const realtime: RealtimePublisher = {
  toUser: (userId, event, payload) => io?.to(rooms.user(userId)).emit(event, payload),
  toConversation: (conversationId, event, payload) => io?.to(rooms.conversation(conversationId)).emit(event, payload),
  joinConversation: (userId, conversationId) => io?.in(rooms.user(userId)).socketsJoin(rooms.conversation(conversationId)),
};

export interface SocketHandlers {
  /** Retorna os ids das conversas do usuário (para entrar nas salas ao conectar). */
  conversationIdsOf(userId: string): Promise<string[]>;
  sendMessage(userId: string, conversationId: string, body: string): Promise<unknown>;
}

/** Sobe o Socket.IO no mesmo servidor HTTP, com adapter Redis (escala horizontal). */
export function setupRealtime(app: FastifyInstance, handlers: SocketHandlers): Server {
  const pub = redis.duplicate();
  const sub = redis.duplicate();

  io = new Server(app.server, {
    cors: { origin: env.CORS_ORIGIN.split(','), credentials: true },
    adapter: createAdapter(pub, sub),
  });

  io.use((socket, next) => {
    try {
      const token = (socket.handshake.auth?.token as string | undefined) ?? '';
      socket.data.user = app.jwt.verify<AuthUser>(token);
      next();
    } catch {
      next(new Error('UNAUTHORIZED'));
    }
  });

  io.on('connection', async (socket) => {
    const user = socket.data.user as AuthUser;
    await socket.join(rooms.user(user.sub));
    const conversationIds = await handlers.conversationIdsOf(user.sub);
    if (conversationIds.length) await socket.join(conversationIds.map(rooms.conversation));

    socket.on('chat:send', async (data: { conversationId?: string; body?: string }, ack?: (r: unknown) => void) => {
      try {
        const message = await handlers.sendMessage(user.sub, String(data?.conversationId), String(data?.body ?? ''));
        ack?.({ ok: true, message });
      } catch (err) {
        ack?.({ ok: false, error: err instanceof Error ? err.message : 'Erro' });
      }
    });
  });

  app.addHook('onClose', async () => {
    await io?.close();
    pub.disconnect();
    sub.disconnect();
  });

  return io;
}
