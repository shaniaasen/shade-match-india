ALTER TYPE "Category" ADD VALUE IF NOT EXISTS 'BLUSH';

ALTER TABLE "CatalogNormalizedRecord"
ADD COLUMN "inferredBlushFormat" TEXT,
ADD COLUMN "inferredBlushColorFamily" TEXT,
ADD COLUMN "inferredBlushIntensity" INTEGER,
ADD COLUMN "inferredBlushUndertoneBias" "Undertone";
