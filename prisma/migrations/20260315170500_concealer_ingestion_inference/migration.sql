ALTER TABLE "CatalogNormalizedRecord"
ADD COLUMN "inferredConcealerUseCase" "ConcealerUseCase",
ADD COLUMN "inferredBrighteningOffset" INTEGER,
ADD COLUMN "inferredIsCorrectorLike" BOOLEAN;
