export type Category =
  | "FOUNDATION"
  | "CONCEALER"
  | "LIPSTICK"
  | "LIP_LINER"
  | "BLUSH"
  | "BLUSH_POWDER"
  | "BLUSH_CREAM"
  | "COLOUR_CORRECTOR"
  | "COMPACT";
export type FinishType =
  | "DEWY"
  | "MATTE"
  | "NATURAL"
  | "RADIANT"
  | "SOFT_MATTE"
  | "SATIN";
export type CoverageType = "LIGHT" | "MEDIUM" | "BUILDABLE" | "FULL";
export type Undertone =
  | "WARM"
  | "NEUTRAL"
  | "COOL"
  | "OLIVE"
  | "GOLDEN"
  | "PEACH"
  | "RED_NEUTRAL";
export type DepthBand =
  | "VERY_LIGHT"
  | "LIGHT"
  | "LIGHT_MEDIUM"
  | "MEDIUM"
  | "TAN"
  | "DEEP"
  | "RICH_DEEP";
export type SkinTypeTag =
  | "DRY"
  | "OILY"
  | "COMBINATION"
  | "NORMAL"
  | "SENSITIVE";
export type ConcealerUseCase =
  | "SKIN_MATCH"
  | "BRIGHTENING"
  | "HIGHLIGHTING"
  | "CORRECTING";

export type ConfidenceLabel =
  | "EXCELLENT_MATCH"
  | "STRONG_MATCH"
  | "CLOSE_MATCH"
  | "USABLE_ALTERNATIVE";

export interface ShadeListing {
  retailerName: string;
  retailerUrl: string;
  productUrl: string;
  priceMrp: number;
  priceSale: number | null;
  currency: string;
  inStock: boolean;
  lastVerifiedAt: string;
}

export interface ShadeWithProduct {
  id: string;
  name: string;
  displayName: string;
  normalizedDepth: number;
  depthBand: DepthBand | null;
  undertone: Undertone;
  hexApprox: string | null;
  colorFamily: string | null;
  intensity: number | null;
  oxidizesSlightly: boolean | null;
  sourceNote: string | null;
  isExactRetailShadeName: boolean;
  concealerUseCase: ConcealerUseCase | null;
  brighteningOffset: number | null;
  isCorrectorLike: boolean | null;
  shadeMetadata: Record<string, string | number | boolean> | null;
  notes: string | null;
  isDiscontinued: boolean;
  product: {
    id: string;
    name: string;
    slug: string;
    category: Category;
    finish: FinishType;
    coverage: CoverageType;
    skinTypeTags: SkinTypeTag[];
    formulaNotes: string | null;
    brand: {
      id: string;
      name: string;
      slug: string;
      availableInIndia: boolean;
    };
  };
  listings: ShadeListing[];
}

export interface RecommendationInput {
  category: Category;
  brandId: string;
  productId: string;
  shadeId: string;
}

export interface RecommendationResult {
  targetShadeId: string;
  targetProductId?: string;
  brand: string;
  product: string;
  targetShadeDisplayName: string;
  category?: Category;
  confidenceScore: number;
  confidenceLabel: ConfidenceLabel;
  explanation: string;
  finish: FinishType;
  coverage: CoverageType;
  skinTypeTags: SkinTypeTag[];
  undertone: Undertone;
  colorFamily?: string | null;
  depthBand?: DepthBand | null;
  swatchHex?: string | null;
  normalizedDepth: number;
  concealerUseCase?: ConcealerUseCase | null;
  noteTag: string;
  listing: ShadeListing | null;
  matchBasis?: Record<string, number>;
}
