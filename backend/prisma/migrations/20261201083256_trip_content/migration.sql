-- AlterTable
ALTER TABLE "trips" ADD COLUMN     "departure_city" VARCHAR(100) NOT NULL DEFAULT 'Belo Horizonte - MG',
ADD COLUMN     "highlights" VARCHAR(200)[] DEFAULT ARRAY[]::VARCHAR(200)[],
ADD COLUMN     "includes" VARCHAR(200)[] DEFAULT ARRAY[]::VARCHAR(200)[];
