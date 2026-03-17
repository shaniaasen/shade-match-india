-- CreateEnum
CREATE TYPE "DepthBand" AS ENUM ('VERY_LIGHT', 'LIGHT', 'LIGHT_MEDIUM', 'MEDIUM', 'TAN', 'DEEP', 'RICH_DEEP');

-- AlterTable
ALTER TABLE "Shade" ADD COLUMN     "depthBand" "DepthBand",
ADD COLUMN     "isExactRetailShadeName" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "oxidizesSlightly" BOOLEAN,
ADD COLUMN     "shadeMetadata" JSONB,
ADD COLUMN     "sourceNote" TEXT;
