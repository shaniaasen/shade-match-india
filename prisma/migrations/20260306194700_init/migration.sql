-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Category" AS ENUM ('FOUNDATION', 'CONCEALER', 'LIPSTICK', 'LIP_LINER', 'BLUSH_POWDER', 'BLUSH_CREAM', 'COLOUR_CORRECTOR', 'COMPACT');

-- CreateEnum
CREATE TYPE "FinishType" AS ENUM ('DEWY', 'MATTE', 'NATURAL', 'RADIANT', 'SOFT_MATTE', 'SATIN');

-- CreateEnum
CREATE TYPE "CoverageType" AS ENUM ('LIGHT', 'MEDIUM', 'BUILDABLE', 'FULL');

-- CreateEnum
CREATE TYPE "Undertone" AS ENUM ('WARM', 'NEUTRAL', 'COOL', 'OLIVE', 'GOLDEN', 'PEACH', 'RED_NEUTRAL');

-- CreateEnum
CREATE TYPE "SkinTypeTag" AS ENUM ('DRY', 'OILY', 'COMBINATION', 'NORMAL', 'SENSITIVE');

-- CreateEnum
CREATE TYPE "ConfidenceLabel" AS ENUM ('EXCELLENT_MATCH', 'STRONG_MATCH', 'CLOSE_MATCH', 'USABLE_ALTERNATIVE');

-- CreateTable
CREATE TABLE "Brand" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "countryOfOrigin" TEXT,
    "availableInIndia" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Brand_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "brandId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "category" "Category" NOT NULL,
    "description" TEXT,
    "finish" "FinishType" NOT NULL,
    "coverage" "CoverageType" NOT NULL,
    "skinTypeTags" "SkinTypeTag"[],
    "formulaNotes" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Shade" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT,
    "displayName" TEXT NOT NULL,
    "normalizedDepth" INTEGER NOT NULL,
    "undertone" "Undertone" NOT NULL,
    "colorFamily" TEXT,
    "intensity" INTEGER,
    "hexApprox" TEXT,
    "isDiscontinued" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Shade_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Retailer" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "websiteUrl" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Retailer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductListing" (
    "id" TEXT NOT NULL,
    "shadeId" TEXT NOT NULL,
    "retailerId" TEXT NOT NULL,
    "productUrl" TEXT NOT NULL,
    "priceMrp" DECIMAL(10,2) NOT NULL,
    "priceSale" DECIMAL(10,2),
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "inStock" BOOLEAN NOT NULL DEFAULT true,
    "lastVerifiedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductListing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShadeMatch" (
    "id" TEXT NOT NULL,
    "sourceShadeId" TEXT NOT NULL,
    "targetShadeId" TEXT NOT NULL,
    "confidenceScore" INTEGER NOT NULL,
    "confidenceLabel" "ConfidenceLabel" NOT NULL,
    "explanation" TEXT NOT NULL,
    "matchBasis" JSONB NOT NULL,
    "isManualOverride" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShadeMatch_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Brand_slug_key" ON "Brand"("slug");

-- CreateIndex
CREATE INDEX "Brand_availableInIndia_idx" ON "Brand"("availableInIndia");

-- CreateIndex
CREATE INDEX "Product_category_brandId_idx" ON "Product"("category", "brandId");

-- CreateIndex
CREATE INDEX "Product_isActive_idx" ON "Product"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "Product_brandId_slug_key" ON "Product"("brandId", "slug");

-- CreateIndex
CREATE INDEX "Shade_productId_normalizedDepth_idx" ON "Shade"("productId", "normalizedDepth");

-- CreateIndex
CREATE INDEX "Shade_undertone_idx" ON "Shade"("undertone");

-- CreateIndex
CREATE INDEX "Shade_colorFamily_idx" ON "Shade"("colorFamily");

-- CreateIndex
CREATE UNIQUE INDEX "Shade_productId_name_key" ON "Shade"("productId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "Retailer_name_websiteUrl_key" ON "Retailer"("name", "websiteUrl");

-- CreateIndex
CREATE INDEX "ProductListing_retailerId_idx" ON "ProductListing"("retailerId");

-- CreateIndex
CREATE UNIQUE INDEX "ProductListing_shadeId_retailerId_key" ON "ProductListing"("shadeId", "retailerId");

-- CreateIndex
CREATE INDEX "ShadeMatch_sourceShadeId_idx" ON "ShadeMatch"("sourceShadeId");

-- CreateIndex
CREATE INDEX "ShadeMatch_targetShadeId_idx" ON "ShadeMatch"("targetShadeId");

-- CreateIndex
CREATE UNIQUE INDEX "ShadeMatch_sourceShadeId_targetShadeId_key" ON "ShadeMatch"("sourceShadeId", "targetShadeId");

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Shade" ADD CONSTRAINT "Shade_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductListing" ADD CONSTRAINT "ProductListing_shadeId_fkey" FOREIGN KEY ("shadeId") REFERENCES "Shade"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductListing" ADD CONSTRAINT "ProductListing_retailerId_fkey" FOREIGN KEY ("retailerId") REFERENCES "Retailer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShadeMatch" ADD CONSTRAINT "ShadeMatch_sourceShadeId_fkey" FOREIGN KEY ("sourceShadeId") REFERENCES "Shade"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShadeMatch" ADD CONSTRAINT "ShadeMatch_targetShadeId_fkey" FOREIGN KEY ("targetShadeId") REFERENCES "Shade"("id") ON DELETE CASCADE ON UPDATE CASCADE;

