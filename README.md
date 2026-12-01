# Turimo

Agência de excursões em grupo para **feriados prolongados, férias e fim de ano**.

- Vitrine de viagens, reserva e confirmação de pagamento pela agência
- **Chat do grupo** da viagem em tempo real (todos os confirmados, inclusive casados)
- **Cupido** 💘: solteiros confirmados na mesma viagem se curtem; curtida recíproca abre um **chat privado**
- **Casados são terminantemente proibidos** no Cupido e em conversas privadas (regra no backend, não só na tela)
- **Convites** por WhatsApp (qualquer viajante, solteiro ou casado, pode convidar)
- **WhatsApp** pela Evolution API (QR) via webhooks — notificações + atendimento automático; Meta Cloud API pronta para quando liberar
- **Painel BI** só para o admin (a agência)

## Arquitetura

Front e back **separados** — dois apps independentes, cada um com seu Dockerfile.

```
backend/    Node + Fastify + Prisma (API REST + Socket.IO)
frontend/   React + Next.js
docker-compose.yml   Postgres, Redis, backend, frontend
```

| Camada | Tecnologia |
|---|---|
| API | Node 22, Fastify 5, Zod (validação), JWT |
| Banco | PostgreSQL 17 + Prisma 7 (migrations) |
| Cache / realtime | Redis 7 (cache do BI + adapter do Socket.IO para escalar horizontalmente) |
| Realtime | Socket.IO |
| Front | Next.js 16 (App Router), React 19, Tailwind 4 |
| Infra | Docker / Docker Compose |

### Backend — organização por módulo

```
src/
  config/        variáveis de ambiente validadas com Zod (falha no boot se faltar algo)
  infra/         prisma, redis, socket.io
  shared/        auth (JWT + guard de admin), erros, error handler
  modules/
    auth/        cadastro, login, perfil (/me)
    trips/       vitrine e CRUD de viagens (admin)
    bookings/    reserva, confirmação (sem overbooking), cancelamento
    invites/     convites por WhatsApp
    romance/     Cupido: candidatos, curtidas, match  (romance.policy.ts = regras puras)
    chat/        conversas e mensagens                  (chat.policy.ts = regras puras)
    bi/          painel da agência (agregações SQL + cache Redis)
    whatsapp/    webhook (verificação + assinatura HMAC) e envio
```

Cada módulo: `*.routes.ts` (HTTP) → `*.service.ts` (caso de uso) → Prisma. Regras de negócio
críticas ficam em `*.policy.ts`, funções puras com testes unitários (`backend/test`).

### Banco — um arquivo por tabela

`backend/prisma/schema/` tem um `.prisma` por tabela (`user.prisma`, `trip.prisma`, `booking.prisma`, …).
Destaques de modelagem:

- IDs **UUID v7** (ordenados no tempo → índices compactos, paginação por cursor)
- Tipos nativos (`uuid`, `varchar(n)`, `timestamptz`, `numeric(10,2)`), tabelas/colunas em `snake_case`
- Índices desenhados por consulta (vitrine, "minhas reservas", "quem me curtiu", histórico do chat, BI)
- Chaves compostas/únicas: 1 reserva por pessoa por viagem, 1 curtida por par, par do match em ordem canônica
- `seats_taken` desnormalizado + `CHECK (seats_taken <= capacity)` → **impossível vender acima da lotação**
- Migration `integrity_checks`: CHECKs, índice único parcial (1 chat de grupo por viagem) e índice parcial da vitrine
- FKs com `RESTRICT` onde há dinheiro (reservas) e `CASCADE` em dados sociais (curtidas, mensagens)

## Rodando

### Tudo em Docker

```bash
cp .env.example .env            # defina JWT_SECRET (>= 32 caracteres)
docker compose up -d --build    # migrations rodam automaticamente na subida do backend
```

- Front: http://localhost:3020
- API: http://localhost:3333 (`/health`)

### Desenvolvimento

```bash
docker compose up -d postgres redis

cd backend
cp .env.example .env            # defina JWT_SECRET
npm install
npm run db:migrate              # aplica migrations
npm run db:seed                 # dados de exemplo
npm run dev                     # http://localhost:3333

cd ../frontend
cp .env.example .env.local
npm install
npm run dev                     # http://localhost:3020
```

Portas do host: Postgres **5442**, Redis **6382** (as padrão estavam ocupadas na máquina de dev).

**Usuários da seed** (senha `turimo123`): `admin1@turimo.local`, `admin2@turimo.local` (admins),
`ana@`, `bruno@`, `carla@` (solteiros), `diego@` (casado) — todos `@turimo.local`.

### Comandos úteis

| Backend | |
|---|---|
| `npm test` | testes das regras (Cupido, chat) |
| `npm run db:migrate -- --name <nome>` | nova migration após mudar o schema |
| `npm run db:deploy` | aplica migrations em produção |
| `npm run db:studio` | Prisma Studio |

## WhatsApp

O canal é escolhido por `WHATSAPP_PROVIDER`: `evolution` (padrão em uso), `meta` ou `log` (só registra).

### Evolution API (em uso)

Usa a Evolution que já roda no Mundo Zest (`zest-canais-evolution`), com uma **instância própria** (`turimo`) —
não mexe nos números dos outros projetos.

1. No `.env` da raiz: `COMPOSE_FILE=docker-compose.yml:docker-compose.evolution.yml`, `EVOLUTION_KEY`
   (a `AUTHENTICATION_API_KEY` da Evolution) e `EVOLUTION_WEBHOOK_SECRET` (qualquer valor aleatório, 16+ caracteres).
2. `docker compose up -d --build` — o backend entra na rede `zest_default` e conversa com a Evolution pelo nome do container.
3. Painel → **WhatsApp** → *Conectar WhatsApp* → leia o QR com o celular da agência.

Ao conectar, o backend registra sozinho o webhook (`/webhooks/evolution?k=<segredo>`, evento `MESSAGES_UPSERT`).
Mensagens recebidas vão para `whatsapp_events` (idempotente) e quem escreve "viagens" recebe os pacotes abertos.

> Evolution é **não oficial** (WhatsApp Web por baixo): evite disparo em massa para não arriscar banimento do número.

### Meta Cloud API (oficial, para depois)

`WHATSAPP_PROVIDER=meta` + `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`;
webhook em `https://SEU_DOMINIO/webhooks/whatsapp`. Fora da janela de 24h a Meta só aceita **templates aprovados**.

## API (resumo)

| Método | Rota | Quem |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | público |
| GET/PATCH | `/me` | logado |
| GET | `/trips?season=`, `/trips/:id` | público |
| POST | `/trips/:id/bookings` · GET `/me/bookings` · POST `/bookings/:id/cancel` | logado |
| POST | `/trips/:id/invites` · GET `/invites/:token` · POST `/invites/:token/accept` | logado / público |
| GET | `/trips/:id/cupid/candidates` · POST `/trips/:id/cupid/likes` · GET `/me/matches` | solteiro confirmado |
| GET | `/me/conversations` · GET/POST `/conversations/:id/messages` | membro |
| GET/POST/PATCH | `/admin/trips`, `/admin/bookings`, `/admin/bookings/:id/confirm`, `/admin/bi/overview` | admin |
| GET/POST | `/admin/whatsapp/status`, `/connect`, `/disconnect`, `/test` | admin |
| POST | `/webhooks/evolution?k=` | Evolution |
| GET/POST | `/webhooks/whatsapp` | Meta |

Socket.IO (auth: `{ token }`): emite `chat:message`, `romance:match`, `booking:confirmed`; recebe `chat:send`.
