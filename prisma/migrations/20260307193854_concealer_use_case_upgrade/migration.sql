-- CreateEnum
CREATE TYPE "ConcealerUseCase" AS ENUM ('SKIN_MATCH', 'BRIGHTENING', 'HIGHLIGHTING', 'CORRECTING');

-- AlterTable
ALTER TABLE "Shade" ADD COLUMN     "brighteningOffset" INTEGER,
ADD COLUMN     "concealerUseCase" "ConcealerUseCase",
ADD COLUMN     "isCorrectorLike" BOOLEAN DEFAULT false;
