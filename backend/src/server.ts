import { buildApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './infra/database.js';
import { realtime, setupRealtime } from './infra/realtime.js';
import { redis } from './infra/redis.js';
import { ChatService } from './modules/chat/chat.service.js';

const app = await buildApp();
const chat = new ChatService(prisma, realtime);

setupRealtime(app, {
  conversationIdsOf: (userId) => chat.conversationIdsOf(userId),
  sendMessage: (userId, conversationId, body) => chat.send(userId, conversationId, body),
});

await app.listen({ port: env.PORT, host: env.HOST });

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, async () => {
    app.log.info(`${signal} recebido, encerrando...`);
    await app.close();
    await prisma.$disconnect();
    redis.disconnect();
    process.exit(0);
  });
}
