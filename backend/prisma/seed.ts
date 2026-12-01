/* Dados de demonstração: 2 admins (a agência), viagens das 3 temporadas e viajantes. */
import bcrypt from 'bcryptjs';
import { prisma } from '../src/infra/database.js';
import { ChatService } from '../src/modules/chat/chat.service.js';
import { CATALOG } from './catalog.js';

const PASSWORD = process.env.SEED_PASSWORD ?? 'turimo123';

async function main() {
  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const user = (email: string, data: Record<string, unknown>) =>
    prisma.user.upsert({ where: { email }, update: {}, create: { email, passwordHash, ...data } as never });

  const admin = await user('admin1@turimo.local', {
    name: 'Admin 1', role: 'ADMIN', maritalStatus: 'MARRIED', gender: 'MALE', birthDate: new Date('1988-01-01'),
  });
  await user('admin2@turimo.local', {
    name: 'Admin 2', role: 'ADMIN', maritalStatus: 'SINGLE', gender: 'FEMALE', birthDate: new Date('1990-01-01'),
  });

  const travelers = await Promise.all([
    user('ana@turimo.local', { name: 'Ana', maritalStatus: 'SINGLE', gender: 'FEMALE', interestedIn: 'MALE', cupidOptIn: true, birthDate: new Date('1996-03-10'), bio: 'Amo praia e forró' }),
    user('bruno@turimo.local', { name: 'Bruno', maritalStatus: 'SINGLE', gender: 'MALE', interestedIn: 'FEMALE', cupidOptIn: true, birthDate: new Date('1993-07-22'), bio: 'Trilha e churrasco' }),
    user('carla@turimo.local', { name: 'Carla', maritalStatus: 'SINGLE', gender: 'FEMALE', interestedIn: 'MALE', cupidOptIn: true, birthDate: new Date('1999-11-02') }),
    user('diego@turimo.local', { name: 'Diego', maritalStatus: 'MARRIED', gender: 'MALE', birthDate: new Date('1985-05-15') }),
  ]);

  // Catálogo: cria o que falta e atualiza o conteúdo do que já existe (vagas e status ficam como estão).
  const trips = [];
  for (const { cover, ...t } of CATALOG) {
    const content = {
      ...t,
      coverUrl: cover,
      startDate: new Date(t.startDate),
      endDate: new Date(t.endDate),
    };
    const existing = await prisma.trip.findFirst({ where: { title: t.title }, select: { id: true } });
    trips.push(
      existing
        ? await prisma.trip.update({ where: { id: existing.id }, data: content })
        : await prisma.trip.create({ data: { ...content, status: 'PUBLISHED', createdById: admin.id } }),
    );
  }

  const reveillon = trips.find((t) => t.title === 'Réveillon em Porto Seguro')!;
  if ((await prisma.booking.count({ where: { tripId: reveillon.id } })) > 0) {
    return console.info(`Catálogo atualizado (${trips.length} viagens).`);
  }

  // Todos confirmados no Réveillon → chat do grupo + Cupido liberado para os solteiros.
  await prisma.$transaction(async (tx) => {
    const conversationId = await ChatService.ensureGroupConversation(tx, reveillon.id);
    for (const t of travelers) {
      await tx.booking.create({
        data: { tripId: reveillon.id, userId: t.id, amount: reveillon.price, status: 'CONFIRMED', confirmedAt: new Date() },
      });
      await tx.conversationMember.create({ data: { conversationId, userId: t.id } });
    }
    await tx.trip.update({ where: { id: reveillon.id }, data: { seatsTaken: travelers.length } });
  });

  console.info(`Seed ok. Senha de todos os usuários: ${PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
