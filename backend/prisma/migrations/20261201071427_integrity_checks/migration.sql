-- Regras de integridade que o Prisma não expressa no schema.

-- Viagem: datas coerentes, preço e lotação válidos, nunca vender acima da capacidade.
ALTER TABLE "trips"
  ADD CONSTRAINT "trips_dates_chk"    CHECK ("end_date" >= "start_date"),
  ADD CONSTRAINT "trips_price_chk"    CHECK ("price" >= 0),
  ADD CONSTRAINT "trips_capacity_chk" CHECK ("capacity" > 0),
  ADD CONSTRAINT "trips_seats_chk"    CHECK ("seats_taken" >= 0 AND "seats_taken" <= "capacity");

ALTER TABLE "bookings"
  ADD CONSTRAINT "bookings_amount_chk" CHECK ("amount" >= 0);

-- Cupido: ninguém curte a si mesmo; par sempre em ordem canônica (a < b).
ALTER TABLE "cupid_likes"
  ADD CONSTRAINT "cupid_likes_not_self_chk" CHECK ("from_id" <> "to_id");

ALTER TABLE "romance_matches"
  ADD CONSTRAINT "romance_matches_order_chk" CHECK ("user_a_id" < "user_b_id");

-- No máximo um chat de GRUPO por viagem (índice único parcial).
CREATE UNIQUE INDEX "conversations_one_group_per_trip"
  ON "conversations" ("trip_id") WHERE "type" = 'GROUP';

-- Vitrine: índice parcial só com viagens publicadas (menor e mais rápido).
CREATE INDEX "trips_published_start_idx"
  ON "trips" ("start_date") WHERE "status" = 'PUBLISHED';
