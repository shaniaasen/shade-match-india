import {
  CatalogReviewStatus,
  Category,
  CoverageType,
  FinishType
} from "@prisma/client";
import { normalizeBlushShade } from "@/lib/blush/normalization";
import { normalizeConcealerShade } from "@/lib/concealer/normalization";
import { normalizeFoundationShade } from "@/lib/foundation/normalization";
import { normalizeLipstickShade } from "@/lib/lipstick/normalization";
import {
  NormalizedCatalogRecord,
  RawCatalogInputRecord
} from "@/lib/ingestion/types";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function titleCase(value: string): string {
  return value
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

const BRAND_CANONICAL_MAP: Record<string, { name: string; slug: string }> = {
  "fenty beauty": { name: "Fenty Beauty", slug: "fenty-beauty" },
  "nykaa cosmetics": { name: "Nykaa", slug: "nykaa" },
  nykaa: { name: "Nykaa", slug: "nykaa" },
  "rare beauty": { name: "Rare Beauty", slug: "rare-beauty" },
  mars: { name: "MARS", slug: "mars" },
  "kay beauty": { name: "Kay Beauty", slug: "kay-beauty" },
  "l'oreal paris": { name: "L'Oreal Paris", slug: "loreal-paris" },
  "loreal paris": { name: "L'Oreal Paris", slug: "loreal-paris" },
  "m.a.c": { name: "MAC", slug: "mac" },
  mac: { name: "MAC", slug: "mac" },
  "maybelline new york": { name: "Maybelline", slug: "maybelline" },
  maybelline: { name: "Maybelline", slug: "maybelline" },
  tirtir: { name: "TIRTIR", slug: "tirtir" },
  "huda beauty": { name: "Huda Beauty", slug: "huda-beauty" },
  "faces canada": { name: "Faces Canada", slug: "faces-canada" },
  "kiko milano": { name: "KIKO Milano", slug: "kiko-milano" },
  kiro: { name: "Kiro", slug: "kiro" },
  sugar: { name: "SUGAR", slug: "sugar" },
  "sugar cosmetics": { name: "SUGAR", slug: "sugar" },
  "charlotte tilbury": {
    name: "Charlotte Tilbury",
    slug: "charlotte-tilbury"
  },
  dior: { name: "Dior", slug: "dior" },
  "dior beauty": { name: "Dior", slug: "dior" },
  nars: { name: "NARS", slug: "nars" },
  renee: { name: "RENEE", slug: "renee" },
  "renee cosmetics": { name: "RENEE", slug: "renee" },
  "e.l.f. cosmetics": { name: "e.l.f. Cosmetics", slug: "elf-cosmetics" },
  "elf cosmetics": { name: "e.l.f. Cosmetics", slug: "elf-cosmetics" }
};

function canonical(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function normalizeCategory(rawCategory?: string | null): Category | null {
  const value = (rawCategory ?? "").toLowerCase();
  if (value.includes("contour")) return null;
  if (
    value.includes("color corrector") ||
    value.includes("colour corrector") ||
    value.includes("corrector")
  ) {
    return value.includes("concealer") ? "CONCEALER" : null;
  }
  if (value.includes("foundation")) return "FOUNDATION";
  if (value.includes("concealer")) return "CONCEALER";
  if (
    value.includes("lip and cheek") ||
    value.includes("cheek palette") ||
    value.includes("blush highlighter") ||
    value.includes("blush-highlighter") ||
    value.includes("blush duo") ||
    value.includes("bronzer") ||
    value.includes("highlighter") ||
    value.includes("illuminator")
  ) {
    return null;
  }
  if (
    value.includes("blush") ||
    value.includes("cheek blush") ||
    value.includes("powder blush") ||
    value.includes("cream blush") ||
    value.includes("liquid blush") ||
    value.includes("blush tint") ||
    value.includes("blush stick")
  ) {
    return "BLUSH";
  }
  if (value.includes("lip liner") || value.includes("lip pencil")) return null;
  if (
    value.includes("lip balm") ||
    value.includes("tinted balm") ||
    value.includes("balm")
  ) {
    return null;
  }
  if (
    value.includes("lipstick") ||
    value.includes("lip color") ||
    value.includes("lip colour") ||
    value.includes("liquid lipstick") ||
    value.includes("matte lipstick") ||
    value.includes("satin lipstick") ||
    value.includes("creme lipstick") ||
    value.includes("gloss stick") ||
    value.includes("lip lacquer") ||
    value.includes("lip tint")
  ) {
    return "LIPSTICK";
  }
  return null;
}

function inferCategoryFromContext(input: {
  rawCategory?: string | null;
  productName: string;
  description?: string | null;
}): Category | null {
  const fromCategory = normalizeCategory(input.rawCategory);
  if (fromCategory) return fromCategory;

  const context =
    `${input.productName} ${input.description ?? ""}`.toLowerCase();
  if (context.includes("lip liner") || context.includes("lip pencil")) {
    return null;
  }
  if (context.includes("lip balm") || context.includes("tinted balm")) {
    return null;
  }
  if (
    context.includes("lip and cheek") ||
    context.includes("cheek palette") ||
    context.includes("blush-highlighter") ||
    context.includes("blush highlighter duo") ||
    context.includes("bronzer") ||
    context.includes("highlighter") ||
    context.includes("illuminator")
  ) {
    return null;
  }
  if (context.includes("concealer")) return "CONCEALER";
  if (context.includes("foundation")) return "FOUNDATION";
  if (
    context.includes("blush") ||
    context.includes("cheek tint") ||
    context.includes("cheek blush")
  ) {
    return "BLUSH";
  }
  if (
    context.includes("lipstick") ||
    context.includes("lip color") ||
    context.includes("lip colour") ||
    context.includes("gloss stick") ||
    context.includes("lip lacquer") ||
    context.includes("lip tint")
  ) {
    return "LIPSTICK";
  }
  return null;
}

function normalizeFinish(rawText: string): FinishType | null {
  const value = rawText.toLowerCase();
  if (value.includes("soft matte")) return "SOFT_MATTE";
  if (value.includes("matte")) return "MATTE";
  if (
    value.includes("glossy") ||
    value.includes("high-shine") ||
    value.includes("vinyl") ||
    value.includes("lacquer") ||
    value.includes("gloss")
  ) {
    return "RADIANT";
  }
  if (value.includes("dewy")) return "DEWY";
  if (value.includes("radiant") || value.includes("luminous")) return "RADIANT";
  if (value.includes("satin")) return "SATIN";
  if (value.includes("natural")) return "NATURAL";
  return null;
}

function normalizeCoverage(rawText: string): CoverageType | null {
  const value = rawText.toLowerCase();
  if (value.includes("full")) return "FULL";
  if (value.includes("buildable")) return "BUILDABLE";
  if (value.includes("light")) return "LIGHT";
  if (value.includes("medium")) return "MEDIUM";
  return null;
}

function normalizeShadeCode(shadeName: string): string | null {
  const codeMatch = shadeName.match(/^([a-z]{0,2}\s?\d{1,3}[a-z]?)/i);
  if (!codeMatch) return null;
  return codeMatch[1].toUpperCase().replace(/\s+/g, " ").trim();
}

function confidenceForRecord(input: {
  hasBrand: boolean;
  hasProduct: boolean;
  hasCategory: boolean;
  hasShade: boolean;
  hasPrice: boolean;
}): number {
  let score = 0.2;
  if (input.hasBrand) score += 0.2;
  if (input.hasProduct) score += 0.2;
  if (input.hasCategory) score += 0.15;
  if (input.hasShade) score += 0.15;
  if (input.hasPrice) score += 0.1;
  return Math.min(1, Number(score.toFixed(2)));
}

export function normalizeRawCatalogRecord(
  raw: RawCatalogInputRecord
): NormalizedCatalogRecord {
  const rawBrandValue = (raw.rawBrandName ?? "Unknown Brand").trim();
  const canonicalBrand = BRAND_CANONICAL_MAP[rawBrandValue.toLowerCase()];
  const brandName = canonicalBrand?.name ?? titleCase(rawBrandValue);
  const productName = (raw.rawProductName ?? "Unknown Product").trim();
  const shadeName = (raw.rawShadeName ?? "Unknown Shade").trim();
  const categoryFromRaw = normalizeCategory(raw.rawCategory);
  const category = inferCategoryFromContext({
    rawCategory: raw.rawCategory,
    productName,
    description: raw.description
  });
  const contextText = `${raw.rawCategory ?? ""} ${raw.rawProductName ?? ""} ${
    raw.description ?? ""
  }`;
  const finish = normalizeFinish(contextText);
  const coverage = normalizeCoverage(contextText);
  const brandSlug = canonicalBrand?.slug ?? slugify(brandName);
  const productSlug = slugify(productName);
  const inferredFoundation =
    category === "FOUNDATION"
      ? normalizeFoundationShade({
          brandSlug,
          productSlug,
          shadeName,
          explicitCode: normalizeShadeCode(shadeName) ?? undefined
        })
      : null;
  const inferredConcealer =
    category === "CONCEALER"
      ? normalizeConcealerShade({
          brandSlug,
          productSlug,
          shadeName,
          explicitCode: normalizeShadeCode(shadeName) ?? undefined
        })
      : null;
  const inferredLipstick =
    category === "LIPSTICK"
      ? normalizeLipstickShade({
          brandSlug,
          productSlug,
          shadeName,
          finish: finish ?? "NATURAL"
        })
      : null;
  const inferredBlush =
    category === "BLUSH"
      ? normalizeBlushShade({
          brandSlug,
          productSlug,
          productName,
          shadeName,
          description: raw.description ?? undefined,
          finish
        })
      : null;
  const normalizedShadeCode =
    inferredFoundation?.code ??
    inferredConcealer?.code ??
    inferredLipstick?.code ??
    normalizeShadeCode(shadeName);

  const duplicateProductKey = `${brandSlug}:${productSlug}:${
    category ?? "UNKNOWN"
  }`;
  const duplicateShadeKey = `${duplicateProductKey}:${canonical(shadeName)}`;

  return {
    normalizedBrandName: brandName,
    normalizedBrandSlug: brandSlug,
    normalizedProductName: productName,
    normalizedProductSlug: productSlug,
    normalizedCategory: category,
    normalizedShadeName: shadeName,
    normalizedShadeCode,
    inferredUndertone:
      inferredFoundation?.undertone ??
      inferredConcealer?.undertone ??
      inferredLipstick?.undertoneBias ??
      inferredBlush?.undertoneBias ??
      null,
    inferredDepthNumber:
      inferredFoundation?.depthNumber ??
      inferredConcealer?.depthNumber ??
      inferredLipstick?.toneDepth ??
      inferredBlush?.intensity ??
      null,
    inferredDepthBand:
      inferredFoundation?.depthBand ?? inferredConcealer?.depthBand ?? null,
    inferredConcealerUseCase: inferredConcealer?.concealerUseCase ?? null,
    inferredBrighteningOffset: inferredConcealer?.brighteningOffset ?? null,
    inferredIsCorrectorLike: inferredConcealer?.isCorrectorLike ?? null,
    inferredLipstickColorFamily: inferredLipstick?.colorFamily ?? null,
    inferredLipstickSubFamily: inferredLipstick?.subFamily ?? null,
    inferredLipstickToneDepth: inferredLipstick?.toneDepth ?? null,
    inferredLipstickUndertoneBias: inferredLipstick?.undertoneBias ?? null,
    inferredBlushFormat: inferredBlush?.format ?? null,
    inferredBlushColorFamily: inferredBlush?.colorFamily ?? null,
    inferredBlushIntensity: inferredBlush?.intensity ?? null,
    inferredBlushUndertoneBias: inferredBlush?.undertoneBias ?? null,
    finish,
    coverage,
    duplicateProductKey,
    duplicateShadeKey,
    sourceConfidence: confidenceForRecord({
      hasBrand: Boolean(raw.rawBrandName),
      hasProduct: Boolean(raw.rawProductName),
      hasCategory: Boolean(categoryFromRaw),
      hasShade: Boolean(raw.rawShadeName),
      hasPrice: typeof raw.price === "number"
    }),
    normalizerVersion: "v1",
    reviewStatus: CatalogReviewStatus.PENDING
  };
}
