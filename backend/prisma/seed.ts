/* Dados de demonstração: 2 admins (a agência), viagens das 3 temporadas e viajantes. */
import bcrypt from 'bcryptjs';
import { prisma } from '../src/infra/database.js';
import { ChatService } from '../src/modules/chat/chat.service.js';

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

  const tripCount = await prisma.trip.count();
  if (tripCount > 0) return console.info('Seed já aplicado.');

  const trips = await Promise.all(
    [
      { title: 'Réveillon em Porto Seguro', destination: 'Porto Seguro - BA', season: 'YEAR_END', startDate: '2026-12-28', endDate: '2027-01-03', price: 2890, capacity: 44 },
      { title: 'Carnaval em Ouro Preto', destination: 'Ouro Preto - MG', season: 'LONG_HOLIDAY', startDate: '2027-02-05', endDate: '2027-02-10', price: 1450, capacity: 40 },
      { title: 'Tiradentes na Serra do Cipó', destination: 'Serra do Cipó - MG', season: 'LONG_HOLIDAY', startDate: '2027-04-17', endDate: '2027-04-21', price: 890, capacity: 30 },
      { title: 'Férias em Arraial do Cabo', destination: 'Arraial do Cabo - RJ', season: 'VACATION', startDate: '2027-07-10', endDate: '2027-07-17', price: 2350, capacity: 44 },
    ].map((t) =>
      prisma.trip.create({
        data: {
          ...t,
          season: t.season as never,
          startDate: new Date(t.startDate),
          endDate: new Date(t.endDate),
          status: 'PUBLISHED',
          description: `Pacote completo com transporte, hospedagem e guia. ${t.destination} com a galera da Turimo!`,
          createdById: admin.id,
        },
      }),
    ),
  );

  // Todos confirmados no Réveillon → chat do grupo + Cupido liberado para os solteiros.
  const reveillon = trips[0]!;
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
