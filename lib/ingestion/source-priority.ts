import { CatalogSourceRetailer, Category } from "@prisma/client";

export type BrandSourcePriorityRule = {
  primary: CatalogSourceRetailer;
  fallbacks: CatalogSourceRetailer[];
};

export const BRAND_SOURCE_PRIORITY: Record<string, BrandSourcePriorityRule> = {
  "fenty-beauty": { primary: "TIRA", fallbacks: ["SEPHORA_INDIA", "NYKAA"] },
  nykaa: { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  "rare-beauty": {
    primary: "SEPHORA_INDIA",
    fallbacks: ["TIRA", "NYKAA"]
  },
  mars: { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  "kay-beauty": { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  "loreal-paris": { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  mac: { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  maybelline: { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  tirtir: { primary: "TIRA", fallbacks: ["NYKAA", "SEPHORA_INDIA"] },
  "huda-beauty": { primary: "TIRA", fallbacks: ["NYKAA", "SEPHORA_INDIA"] },
  "faces-canada": { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  "kiko-milano": { primary: "TIRA", fallbacks: ["NYKAA", "SEPHORA_INDIA"] },
  kiro: { primary: "TIRA", fallbacks: ["NYKAA", "SEPHORA_INDIA"] },
  sugar: { primary: "TIRA", fallbacks: ["NYKAA", "SEPHORA_INDIA"] },
  "charlotte-tilbury": {
    primary: "NYKAA",
    fallbacks: ["TIRA", "SEPHORA_INDIA"]
  },
  dior: { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  nars: { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  renee: { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  "elf-cosmetics": { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] }
};

export const BLUSH_BRAND_SOURCE_PRIORITY: Record<
  string,
  BrandSourcePriorityRule
> = {
  nykaa: { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  mac: { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  "elf-cosmetics": { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  "kay-beauty": { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  "charlotte-tilbury": {
    primary: "NYKAA",
    fallbacks: ["TIRA", "SEPHORA_INDIA"]
  },
  dior: { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  "huda-beauty": { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  mars: { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  maybelline: { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  nars: { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  renee: { primary: "NYKAA", fallbacks: ["TIRA", "SEPHORA_INDIA"] },
  "kiko-milano": { primary: "TIRA", fallbacks: ["NYKAA", "SEPHORA_INDIA"] },
  kiro: { primary: "TIRA", fallbacks: ["NYKAA", "SEPHORA_INDIA"] },
  "fenty-beauty": { primary: "TIRA", fallbacks: ["SEPHORA_INDIA", "NYKAA"] },
  sugar: { primary: "TIRA", fallbacks: ["NYKAA", "SEPHORA_INDIA"] },
  "rare-beauty": {
    primary: "SEPHORA_INDIA",
    fallbacks: ["TIRA", "NYKAA"]
  }
};

export const DEFAULT_SOURCE_PRIORITY: BrandSourcePriorityRule = {
  primary: "NYKAA",
  fallbacks: ["TIRA", "SEPHORA_INDIA"]
};

export function getBrandSourcePriority(
  brandSlug: string,
  category?: Category | null
): BrandSourcePriorityRule {
  if (category === "BLUSH") {
    return BLUSH_BRAND_SOURCE_PRIORITY[brandSlug] ?? DEFAULT_SOURCE_PRIORITY;
  }
  return BRAND_SOURCE_PRIORITY[brandSlug] ?? DEFAULT_SOURCE_PRIORITY;
}

export function sourceRankForBrand(
  brandSlug: string,
  source: CatalogSourceRetailer,
  category?: Category | null
): number {
  const rule = getBrandSourcePriority(brandSlug, category);
  if (source === rule.primary) return 0;
  const fallbackIndex = rule.fallbacks.indexOf(source);
  if (fallbackIndex >= 0) return fallbackIndex + 1;
  return 999;
}
