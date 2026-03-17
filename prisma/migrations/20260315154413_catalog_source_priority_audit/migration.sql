-- AlterTable
ALTER TABLE "CatalogNormalizedRecord" ADD COLUMN     "conflictNote" TEXT,
ADD COLUMN     "promotedAt" TIMESTAMP(3),
ADD COLUMN     "promotionDecision" TEXT,
ADD COLUMN     "usedPrimarySource" BOOLEAN,
ADD COLUMN     "winnerSourceRetailer" "CatalogSourceRetailer";
