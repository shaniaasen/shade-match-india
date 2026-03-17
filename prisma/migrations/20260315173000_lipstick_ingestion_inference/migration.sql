ALTER TABLE "CatalogNormalizedRecord"
ADD COLUMN "inferredLipstickColorFamily" TEXT,
ADD COLUMN "inferredLipstickSubFamily" TEXT,
ADD COLUMN "inferredLipstickToneDepth" INTEGER,
ADD COLUMN "inferredLipstickUndertoneBias" "Undertone";
