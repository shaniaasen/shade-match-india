-- CreateEnum
CREATE TYPE "CatalogSourceRetailer" AS ENUM ('NYKAA', 'TIRA', 'SEPHORA_INDIA');

-- CreateEnum
CREATE TYPE "CatalogReviewStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "CatalogRawRecord" (
    "id" TEXT NOT NULL,
    "sourceRetailer" "CatalogSourceRetailer" NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "rawBrandName" TEXT,
    "rawProductName" TEXT,
    "rawCategory" TEXT,
    "rawShadeName" TEXT,
    "price" DECIMAL(10,2),
    "currency" TEXT,
    "imageUrl" TEXT,
    "description" TEXT,
    "scrapedAt" TIMESTAMP(3) NOT NULL,
    "ingestRunId" TEXT NOT NULL,
    "rawPayload" JSONB,
    "parseVersion" TEXT NOT NULL DEFAULT 'v1',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CatalogRawRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CatalogNormalizedRecord" (
    "id" TEXT NOT NULL,
    "rawRecordId" TEXT NOT NULL,
    "normalizedBrandName" TEXT NOT NULL,
    "normalizedBrandSlug" TEXT NOT NULL,
    "normalizedProductName" TEXT NOT NULL,
    "normalizedProductSlug" TEXT NOT NULL,
    "normalizedCategory" "Category",
    "normalizedShadeName" TEXT NOT NULL,
    "normalizedShadeCode" TEXT,
    "finish" "FinishType",
    "coverage" "CoverageType",
    "duplicateProductKey" TEXT NOT NULL,
    "duplicateShadeKey" TEXT NOT NULL,
    "sourceConfidence" DOUBLE PRECISION NOT NULL,
    "normalizerVersion" TEXT NOT NULL DEFAULT 'v1',
    "reviewStatus" "CatalogReviewStatus" NOT NULL DEFAULT 'PENDING',
    "reviewNotes" TEXT,
    "curatedProductId" TEXT,
    "curatedShadeId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CatalogNormalizedRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CatalogRawRecord_sourceRetailer_ingestRunId_idx" ON "CatalogRawRecord"("sourceRetailer", "ingestRunId");

-- CreateIndex
CREATE INDEX "CatalogRawRecord_sourceUrl_idx" ON "CatalogRawRecord"("sourceUrl");

-- CreateIndex
CREATE INDEX "CatalogNormalizedRecord_reviewStatus_idx" ON "CatalogNormalizedRecord"("reviewStatus");

-- CreateIndex
CREATE INDEX "CatalogNormalizedRecord_duplicateProductKey_idx" ON "CatalogNormalizedRecord"("duplicateProductKey");

-- CreateIndex
CREATE INDEX "CatalogNormalizedRecord_duplicateShadeKey_idx" ON "CatalogNormalizedRecord"("duplicateShadeKey");

-- CreateIndex
CREATE INDEX "CatalogNormalizedRecord_normalizedCategory_idx" ON "CatalogNormalizedRecord"("normalizedCategory");

-- AddForeignKey
ALTER TABLE "CatalogNormalizedRecord" ADD CONSTRAINT "CatalogNormalizedRecord_rawRecordId_fkey" FOREIGN KEY ("rawRecordId") REFERENCES "CatalogRawRecord"("id") ON DELETE CASCADE ON UPDATE CASCADE;
