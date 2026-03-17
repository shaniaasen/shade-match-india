import {
  CatalogReviewStatus,
  CatalogSourceRetailer,
  Category,
  ConcealerUseCase,
  CoverageType,
  DepthBand,
  FinishType,
  Undertone
} from "@prisma/client";

export type RawCatalogInputRecord = {
  sourceRetailer: CatalogSourceRetailer;
  sourceUrl: string;
  rawBrandName?: string | null;
  rawProductName?: string | null;
  rawCategory?: string | null;
  rawShadeName?: string | null;
  price?: number | null;
  currency?: string | null;
  imageUrl?: string | null;
  description?: string | null;
  scrapedAt?: string | Date | null;
  rawPayload?: unknown;
};

export type NormalizedCatalogRecord = {
  normalizedBrandName: string;
  normalizedBrandSlug: string;
  normalizedProductName: string;
  normalizedProductSlug: string;
  normalizedCategory: Category | null;
  normalizedShadeName: string;
  normalizedShadeCode: string | null;
  inferredUndertone: Undertone | null;
  inferredDepthNumber: number | null;
  inferredDepthBand: DepthBand | null;
  inferredConcealerUseCase: ConcealerUseCase | null;
  inferredBrighteningOffset: number | null;
  inferredIsCorrectorLike: boolean | null;
  inferredLipstickColorFamily: string | null;
  inferredLipstickSubFamily: string | null;
  inferredLipstickToneDepth: number | null;
  inferredLipstickUndertoneBias: Undertone | null;
  inferredBlushFormat: string | null;
  inferredBlushColorFamily: string | null;
  inferredBlushIntensity: number | null;
  inferredBlushUndertoneBias: Undertone | null;
  finish: FinishType | null;
  coverage: CoverageType | null;
  duplicateProductKey: string;
  duplicateShadeKey: string;
  sourceConfidence: number;
  normalizerVersion: string;
  reviewStatus: CatalogReviewStatus;
};

export type CatalogIngestResult = {
  ingestRunId: string;
  sourceRetailer: CatalogSourceRetailer;
  rawCount: number;
  normalizedCount: number;
};

export type PromotionResult = {
  processed: number;
  promoted: number;
  skipped: number;
  wins: Array<{
    normalizedRecordId: string;
    duplicateShadeKey: string;
    brandSlug: string;
    sourceRetailer: CatalogSourceRetailer;
    usedPrimarySource: boolean;
    reason: string;
  }>;
};
