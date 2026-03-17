import {
  Category,
  ConfidenceLabel,
  CoverageType,
  FinishType,
  SkinTypeTag,
  Undertone
} from "@prisma/client";

export type RetailerName =
  | "Nykaa"
  | "NykaaMan"
  | "Tira"
  | "Amazon India"
  | "Myntra"
  | "Sephora India";

export type BrandSeed = {
  name: string;
  slug: string;
  countryOfOrigin: string;
};

export type ProductSeed = {
  key: string;
  brandSlug: string;
  name: string;
  slug: string;
  category: Category;
  finish: FinishType;
  coverage: CoverageType;
  skinTypeTags: SkinTypeTag[];
  formulaNotes?: string;
  basePrice: number;
  retailer: RetailerName;
};

export type ShadeSeed = {
  key: string;
  productKey: string;
  name: string;
  displayName: string;
  code?: string;
  normalizedDepth: number;
  undertone: Undertone;
  colorFamily?: string;
  intensity?: number;
  notes?: string;
};

export type ManualMatchSeed = {
  sourceKey: string;
  targetKey: string;
  confidenceScore: number;
  confidenceLabel: ConfidenceLabel;
  explanation: string;
};

export const BRANDS: BrandSeed[] = [
  { name: "Maybelline", slug: "maybelline", countryOfOrigin: "USA" },
  { name: "Kay Beauty", slug: "kay-beauty", countryOfOrigin: "India" },
  { name: "MARS", slug: "mars", countryOfOrigin: "India" },
  { name: "SUGAR", slug: "sugar", countryOfOrigin: "India" },
  { name: "Huda Beauty", slug: "huda-beauty", countryOfOrigin: "UAE" },
  { name: "Swiss Beauty", slug: "swiss-beauty", countryOfOrigin: "India" },
  { name: "Nykaa", slug: "nykaa", countryOfOrigin: "India" },
  { name: "L'Oreal Paris", slug: "loreal-paris", countryOfOrigin: "France" },
  { name: "Lakme", slug: "lakme", countryOfOrigin: "India" },
  { name: "MAC", slug: "mac", countryOfOrigin: "Canada" },
  { name: "TIRTIR", slug: "tirtir", countryOfOrigin: "South Korea" },
  { name: "Rare Beauty", slug: "rare-beauty", countryOfOrigin: "USA" },
  { name: "Fenty Beauty", slug: "fenty-beauty", countryOfOrigin: "USA" },
  { name: "KIKO Milano", slug: "kiko-milano", countryOfOrigin: "Italy" },
  {
    name: "Charlotte Tilbury",
    slug: "charlotte-tilbury",
    countryOfOrigin: "UK"
  },
  { name: "e.l.f. Cosmetics", slug: "elf-cosmetics", countryOfOrigin: "USA" },
  { name: "FAE Beauty", slug: "fae-beauty", countryOfOrigin: "India" },
  { name: "Faces Canada", slug: "faces-canada", countryOfOrigin: "India" }
];

export const RETAILERS: Array<{ name: RetailerName; websiteUrl: string }> = [
  { name: "Nykaa", websiteUrl: "https://www.nykaa.com" },
  { name: "NykaaMan", websiteUrl: "https://www.nykaaman.com" },
  { name: "Tira", websiteUrl: "https://www.tirabeauty.com" },
  { name: "Amazon India", websiteUrl: "https://www.amazon.in" },
  { name: "Myntra", websiteUrl: "https://www.myntra.com" },
  { name: "Sephora India", websiteUrl: "https://www.sephora.in" }
];

export const PRODUCTS: ProductSeed[] = [
  {
    key: "nykaa-skingenius-foundation",
    brandSlug: "nykaa",
    name: "SKINgenius Sculpting & Hydrating Dewy Foundation",
    slug: "skingenius-sculpting-hydrating-dewy-foundation",
    category: "FOUNDATION",
    finish: "DEWY",
    coverage: "BUILDABLE",
    skinTypeTags: ["DRY", "COMBINATION", "NORMAL"],
    formulaNotes: "Hydrating serum-like finish",
    basePrice: 649,
    retailer: "Nykaa"
  },
  {
    key: "maybelline-fit-me-foundation",
    brandSlug: "maybelline",
    name: "Fit Me Matte + Poreless Foundation",
    slug: "fit-me-matte-poreless-foundation",
    category: "FOUNDATION",
    finish: "MATTE",
    coverage: "MEDIUM",
    skinTypeTags: ["COMBINATION", "OILY", "NORMAL"],
    basePrice: 699,
    retailer: "Nykaa"
  },
  {
    key: "kay-hydrating-foundation",
    brandSlug: "kay-beauty",
    name: "Hydrating Foundation",
    slug: "hydrating-foundation",
    category: "FOUNDATION",
    finish: "NATURAL",
    coverage: "BUILDABLE",
    skinTypeTags: ["DRY", "COMBINATION", "SENSITIVE"],
    basePrice: 1200,
    retailer: "Nykaa"
  },
  {
    key: "loreal-true-match-foundation",
    brandSlug: "loreal-paris",
    name: "True Match Super Blendable Foundation",
    slug: "true-match-super-blendable-foundation",
    category: "FOUNDATION",
    finish: "NATURAL",
    coverage: "MEDIUM",
    skinTypeTags: ["COMBINATION", "NORMAL", "SENSITIVE"],
    basePrice: 1099,
    retailer: "Nykaa"
  },
  {
    key: "lakme-primer-matte-foundation",
    brandSlug: "lakme",
    name: "9to5 Primer + Matte Perfect Cover Foundation",
    slug: "9to5-primer-matte-perfect-cover-foundation",
    category: "FOUNDATION",
    finish: "SOFT_MATTE",
    coverage: "MEDIUM",
    skinTypeTags: ["COMBINATION", "OILY", "NORMAL"],
    basePrice: 575,
    retailer: "Myntra"
  },
  {
    key: "huda-fauxfilter-foundation",
    brandSlug: "huda-beauty",
    name: "#FauxFilter Luminous Matte Foundation",
    slug: "fauxfilter-luminous-matte-foundation",
    category: "FOUNDATION",
    finish: "SOFT_MATTE",
    coverage: "FULL",
    skinTypeTags: ["COMBINATION", "OILY", "NORMAL"],
    basePrice: 3990,
    retailer: "Tira"
  },
  {
    key: "mac-studio-fix-foundation",
    brandSlug: "mac",
    name: "Studio Fix Fluid SPF 15 Foundation",
    slug: "studio-fix-fluid-spf-15-foundation",
    category: "FOUNDATION",
    finish: "SOFT_MATTE",
    coverage: "FULL",
    skinTypeTags: ["COMBINATION", "OILY", "NORMAL"],
    basePrice: 4200,
    retailer: "Nykaa"
  },
  {
    key: "fenty-pro-filtr-foundation",
    brandSlug: "fenty-beauty",
    name: "Pro Filt'r Soft Matte Longwear Foundation",
    slug: "pro-filtr-soft-matte-foundation",
    category: "FOUNDATION",
    finish: "SOFT_MATTE",
    coverage: "FULL",
    skinTypeTags: ["COMBINATION", "OILY", "NORMAL"],
    basePrice: 3650,
    retailer: "Sephora India"
  },
  {
    key: "tirtir-mask-fit-foundation",
    brandSlug: "tirtir",
    name: "Mask Fit Red Cushion Foundation",
    slug: "mask-fit-red-cushion-foundation",
    category: "FOUNDATION",
    finish: "RADIANT",
    coverage: "BUILDABLE",
    skinTypeTags: ["DRY", "NORMAL", "COMBINATION"],
    basePrice: 2499,
    retailer: "Tira"
  },
  {
    key: "swiss-real-base-foundation",
    brandSlug: "swiss-beauty",
    name: "Real Makeup Base High Coverage Foundation",
    slug: "real-makeup-base-high-coverage-foundation",
    category: "FOUNDATION",
    finish: "NATURAL",
    coverage: "FULL",
    skinTypeTags: ["COMBINATION", "OILY", "NORMAL"],
    basePrice: 399,
    retailer: "Amazon India"
  },
  {
    key: "maybelline-age-rewind-concealer",
    brandSlug: "maybelline",
    name: "Instant Age Rewind Concealer",
    slug: "instant-age-rewind-concealer",
    category: "CONCEALER",
    finish: "NATURAL",
    coverage: "BUILDABLE",
    skinTypeTags: ["COMBINATION", "DRY", "NORMAL"],
    basePrice: 729,
    retailer: "Nykaa"
  },
  {
    key: "kay-hd-concealer",
    brandSlug: "kay-beauty",
    name: "HD Liquid Concealer",
    slug: "hd-liquid-concealer",
    category: "CONCEALER",
    finish: "NATURAL",
    coverage: "BUILDABLE",
    skinTypeTags: ["COMBINATION", "DRY", "NORMAL"],
    basePrice: 899,
    retailer: "Nykaa"
  },
  {
    key: "huda-fauxfilter-concealer",
    brandSlug: "huda-beauty",
    name: "FauxFilter Luminous Matte Concealer",
    slug: "fauxfilter-luminous-matte-concealer",
    category: "CONCEALER",
    finish: "SOFT_MATTE",
    coverage: "FULL",
    skinTypeTags: ["COMBINATION", "OILY", "NORMAL"],
    basePrice: 2850,
    retailer: "Tira"
  },
  {
    key: "nykaa-skin-shield-concealer",
    brandSlug: "nykaa",
    name: "Skin Shield Serum Concealer",
    slug: "skin-shield-serum-concealer",
    category: "CONCEALER",
    finish: "RADIANT",
    coverage: "BUILDABLE",
    skinTypeTags: ["DRY", "SENSITIVE", "NORMAL"],
    basePrice: 699,
    retailer: "Nykaa"
  },
  {
    key: "loreal-infallible-concealer",
    brandSlug: "loreal-paris",
    name: "Infallible Full Wear Concealer",
    slug: "infallible-full-wear-concealer",
    category: "CONCEALER",
    finish: "MATTE",
    coverage: "FULL",
    skinTypeTags: ["COMBINATION", "OILY", "NORMAL"],
    basePrice: 950,
    retailer: "Nykaa"
  },
  {
    key: "rare-brightener-concealer",
    brandSlug: "rare-beauty",
    name: "Positive Light Under Eye Brightener",
    slug: "positive-light-under-eye-brightener",
    category: "CONCEALER",
    finish: "RADIANT",
    coverage: "LIGHT",
    skinTypeTags: ["DRY", "NORMAL", "COMBINATION"],
    basePrice: 2600,
    retailer: "Sephora India"
  },
  {
    key: "fenty-retouch-concealer",
    brandSlug: "fenty-beauty",
    name: "Pro Filt'r Instant Retouch Concealer",
    slug: "pro-filtr-instant-retouch-concealer",
    category: "CONCEALER",
    finish: "SOFT_MATTE",
    coverage: "FULL",
    skinTypeTags: ["COMBINATION", "OILY", "NORMAL"],
    basePrice: 2850,
    retailer: "Sephora India"
  },
  {
    key: "faces-ultime-concealer",
    brandSlug: "faces-canada",
    name: "Ultime Pro HD Intense Concealer",
    slug: "ultime-pro-hd-intense-concealer",
    category: "CONCEALER",
    finish: "NATURAL",
    coverage: "MEDIUM",
    skinTypeTags: ["COMBINATION", "NORMAL", "OILY"],
    basePrice: 549,
    retailer: "Amazon India"
  },
  {
    key: "mars-seal-concealer",
    brandSlug: "mars",
    name: "Seal The Deal Concealer",
    slug: "seal-the-deal-concealer",
    category: "CONCEALER",
    finish: "NATURAL",
    coverage: "MEDIUM",
    skinTypeTags: ["COMBINATION", "NORMAL", "OILY"],
    basePrice: 299,
    retailer: "Amazon India"
  },
  {
    key: "lakme-compact",
    brandSlug: "lakme",
    name: "Radiance Complexion Compact",
    slug: "radiance-complexion-compact",
    category: "COMPACT",
    finish: "MATTE",
    coverage: "LIGHT",
    skinTypeTags: ["COMBINATION", "NORMAL", "OILY"],
    basePrice: 225,
    retailer: "Myntra"
  },
  {
    key: "mac-powder-compact",
    brandSlug: "mac",
    name: "Studio Fix Powder Plus Foundation",
    slug: "studio-fix-powder-plus-foundation",
    category: "COMPACT",
    finish: "MATTE",
    coverage: "BUILDABLE",
    skinTypeTags: ["COMBINATION", "NORMAL", "OILY"],
    basePrice: 3900,
    retailer: "Nykaa"
  },
  {
    key: "sugar-compact",
    brandSlug: "sugar",
    name: "Dream Cover SPF15 Mattifying Compact",
    slug: "dream-cover-spf15-mattifying-compact",
    category: "COMPACT",
    finish: "MATTE",
    coverage: "MEDIUM",
    skinTypeTags: ["COMBINATION", "NORMAL", "OILY"],
    basePrice: 399,
    retailer: "Nykaa"
  },
  {
    key: "swiss-corrector-palette",
    brandSlug: "swiss-beauty",
    name: "Colour Correcting Concealer Palette",
    slug: "colour-correcting-concealer-palette",
    category: "COLOUR_CORRECTOR",
    finish: "NATURAL",
    coverage: "BUILDABLE",
    skinTypeTags: ["COMBINATION", "NORMAL", "OILY"],
    basePrice: 349,
    retailer: "Amazon India"
  },
  {
    key: "fae-corrector-stick",
    brandSlug: "fae-beauty",
    name: "Buildable Colour Corrector Stick",
    slug: "buildable-colour-corrector-stick",
    category: "COLOUR_CORRECTOR",
    finish: "NATURAL",
    coverage: "BUILDABLE",
    skinTypeTags: ["COMBINATION", "DRY", "NORMAL"],
    basePrice: 799,
    retailer: "Nykaa"
  },
  {
    key: "nykaa-corrector-palette",
    brandSlug: "nykaa",
    name: "All-in-One Colour Corrector Palette",
    slug: "all-in-one-colour-corrector-palette",
    category: "COLOUR_CORRECTOR",
    finish: "NATURAL",
    coverage: "BUILDABLE",
    skinTypeTags: ["COMBINATION", "NORMAL", "OILY"],
    basePrice: 699,
    retailer: "Nykaa"
  },
  {
    key: "maybelline-superstay-lipstick",
    brandSlug: "maybelline",
    name: "Super Stay Matte Ink Liquid Lipstick",
    slug: "super-stay-matte-ink-liquid-lipstick",
    category: "LIPSTICK",
    finish: "MATTE",
    coverage: "FULL",
    skinTypeTags: ["NORMAL"],
    basePrice: 699,
    retailer: "Nykaa"
  },
  {
    key: "huda-power-bullet-lipstick",
    brandSlug: "huda-beauty",
    name: "Power Bullet Matte Lipstick",
    slug: "power-bullet-matte-lipstick",
    category: "LIPSTICK",
    finish: "MATTE",
    coverage: "FULL",
    skinTypeTags: ["NORMAL"],
    basePrice: 2400,
    retailer: "Tira"
  },
  {
    key: "rare-kind-words-lipstick",
    brandSlug: "rare-beauty",
    name: "Kind Words Matte Lipstick",
    slug: "kind-words-matte-lipstick",
    category: "LIPSTICK",
    finish: "MATTE",
    coverage: "FULL",
    skinTypeTags: ["NORMAL"],
    basePrice: 2500,
    retailer: "Sephora India"
  },
  {
    key: "sugar-smudge-lipstick",
    brandSlug: "sugar",
    name: "Smudge Me Not Liquid Lipstick",
    slug: "smudge-me-not-liquid-lipstick",
    category: "LIPSTICK",
    finish: "MATTE",
    coverage: "FULL",
    skinTypeTags: ["NORMAL"],
    basePrice: 549,
    retailer: "Nykaa"
  },
  {
    key: "nykaa-matte-to-last-lipstick",
    brandSlug: "nykaa",
    name: "Matte To Last Liquid Lipstick",
    slug: "matte-to-last-liquid-lipstick",
    category: "LIPSTICK",
    finish: "MATTE",
    coverage: "FULL",
    skinTypeTags: ["NORMAL"],
    basePrice: 699,
    retailer: "Nykaa"
  },
  {
    key: "faces-matte-lipstick",
    brandSlug: "faces-canada",
    name: "Ultime Pro HD Intense Matte Lip + Primer",
    slug: "ultime-pro-hd-intense-matte-lip-primer",
    category: "LIPSTICK",
    finish: "MATTE",
    coverage: "FULL",
    skinTypeTags: ["NORMAL"],
    basePrice: 799,
    retailer: "Amazon India"
  },
  {
    key: "mac-lip-liner",
    brandSlug: "mac",
    name: "Lip Pencil",
    slug: "lip-pencil",
    category: "LIP_LINER",
    finish: "MATTE",
    coverage: "FULL",
    skinTypeTags: ["NORMAL"],
    basePrice: 2200,
    retailer: "Nykaa"
  },
  {
    key: "mars-lip-liner",
    brandSlug: "mars",
    name: "Edge of Desire Lip Liner",
    slug: "edge-of-desire-lip-liner",
    category: "LIP_LINER",
    finish: "MATTE",
    coverage: "FULL",
    skinTypeTags: ["NORMAL"],
    basePrice: 179,
    retailer: "Amazon India"
  },
  {
    key: "kay-creme-blush",
    brandSlug: "kay-beauty",
    name: "Creme Blush",
    slug: "creme-blush",
    category: "BLUSH_CREAM",
    finish: "RADIANT",
    coverage: "BUILDABLE",
    skinTypeTags: ["DRY", "NORMAL", "COMBINATION"],
    basePrice: 799,
    retailer: "Nykaa"
  },
  {
    key: "rare-soft-pinch-blush",
    brandSlug: "rare-beauty",
    name: "Soft Pinch Liquid Blush",
    slug: "soft-pinch-liquid-blush",
    category: "BLUSH_CREAM",
    finish: "RADIANT",
    coverage: "BUILDABLE",
    skinTypeTags: ["DRY", "NORMAL", "COMBINATION"],
    basePrice: 2500,
    retailer: "Sephora India"
  },
  {
    key: "nykaa-powder-blush",
    brandSlug: "nykaa",
    name: "Get Cheeky! Powder Blush",
    slug: "get-cheeky-powder-blush",
    category: "BLUSH_POWDER",
    finish: "SATIN",
    coverage: "BUILDABLE",
    skinTypeTags: ["COMBINATION", "NORMAL", "OILY"],
    basePrice: 399,
    retailer: "Nykaa"
  },
  {
    key: "mac-powder-blush",
    brandSlug: "mac",
    name: "Powder Blush",
    slug: "powder-blush",
    category: "BLUSH_POWDER",
    finish: "SATIN",
    coverage: "BUILDABLE",
    skinTypeTags: ["COMBINATION", "NORMAL", "OILY"],
    basePrice: 3000,
    retailer: "Nykaa"
  }
];

function shade(
  productKey: string,
  keySuffix: string,
  displayName: string,
  normalizedDepth: number,
  undertone: Undertone,
  extra?: Pick<ShadeSeed, "code" | "colorFamily" | "intensity" | "notes">
): ShadeSeed {
  return {
    key: `${productKey}:${keySuffix}`,
    productKey,
    name: displayName,
    displayName,
    normalizedDepth,
    undertone,
    ...extra
  };
}

export const SHADES: ShadeSeed[] = [
  shade(
    "nykaa-skingenius-foundation",
    "pure-ivory-01",
    "Pure Ivory 01",
    2,
    "NEUTRAL"
  ),
  shade(
    "nykaa-skingenius-foundation",
    "almond-beige-02",
    "Almond Beige 02",
    4,
    "WARM"
  ),
  shade(
    "nykaa-skingenius-foundation",
    "warm-sand-03",
    "Warm Sand 03",
    6,
    "GOLDEN"
  ),
  shade(
    "nykaa-skingenius-foundation",
    "true-tan-04",
    "True Tan 04",
    8,
    "WARM",
    { notes: "Anchor MVP shade" }
  ),
  shade(
    "nykaa-skingenius-foundation",
    "golden-honey-05",
    "Golden Honey 05",
    9,
    "GOLDEN"
  ),

  shade(
    "maybelline-fit-me-foundation",
    "128-warm-nude",
    "128 Warm Nude",
    4,
    "WARM"
  ),
  shade(
    "maybelline-fit-me-foundation",
    "220-natural-beige",
    "220 Natural Beige",
    6,
    "NEUTRAL"
  ),
  shade(
    "maybelline-fit-me-foundation",
    "228-soft-tan",
    "228 Soft Tan",
    8,
    "WARM"
  ),
  shade(
    "maybelline-fit-me-foundation",
    "310-sun-beige",
    "310 Sun Beige",
    9,
    "GOLDEN"
  ),
  shade(
    "maybelline-fit-me-foundation",
    "332-golden-caramel",
    "332 Golden Caramel",
    10,
    "GOLDEN"
  ),

  shade("kay-hydrating-foundation", "130n-medium", "130N Medium", 5, "NEUTRAL"),
  shade("kay-hydrating-foundation", "145y-medium", "145Y Medium", 6, "WARM"),
  shade("kay-hydrating-foundation", "150n-tan", "150N Tan", 7, "NEUTRAL"),
  shade("kay-hydrating-foundation", "155y-tan", "155Y Tan", 7, "WARM"),
  shade("kay-hydrating-foundation", "160p-tan", "160P Tan", 8, "PEACH"),
  shade("kay-hydrating-foundation", "165n-tan", "165N Tan", 8, "NEUTRAL"),
  shade("kay-hydrating-foundation", "170y-tan", "170Y Tan", 9, "WARM"),
  shade("kay-hydrating-foundation", "175n-deep", "175N Deep", 10, "NEUTRAL"),

  shade(
    "loreal-true-match-foundation",
    "3n-cream-beige",
    "3N Creamy Beige",
    5,
    "NEUTRAL"
  ),
  shade(
    "loreal-true-match-foundation",
    "4d-4w-natural-beige",
    "4D/4W Natural Beige",
    6,
    "WARM"
  ),
  shade(
    "loreal-true-match-foundation",
    "5d-5w-golden-sand",
    "5D/5W Golden Sand",
    7,
    "GOLDEN"
  ),
  shade(
    "loreal-true-match-foundation",
    "6d-6w-sun-beige",
    "6D/6W Sun Beige",
    8,
    "WARM"
  ),
  shade(
    "loreal-true-match-foundation",
    "7d-7w-golden-amber",
    "7D/7W Golden Amber",
    9,
    "GOLDEN"
  ),

  shade(
    "lakme-primer-matte-foundation",
    "w120-warm-ivory",
    "W120 Warm Ivory",
    4,
    "WARM"
  ),
  shade(
    "lakme-primer-matte-foundation",
    "w180-warm-natural",
    "W180 Warm Natural",
    6,
    "WARM"
  ),
  shade(
    "lakme-primer-matte-foundation",
    "w240-warm-beige",
    "W240 Warm Beige",
    7,
    "WARM"
  ),
  shade(
    "lakme-primer-matte-foundation",
    "w320-warm-caramel",
    "W320 Warm Caramel",
    8,
    "GOLDEN"
  ),
  shade(
    "lakme-primer-matte-foundation",
    "c340-cool-cocoa",
    "C340 Cool Cocoa",
    10,
    "COOL"
  ),

  shade(
    "huda-fauxfilter-foundation",
    "220n-custard",
    "220N Custard",
    5,
    "NEUTRAL"
  ),
  shade(
    "huda-fauxfilter-foundation",
    "310g-amaretti",
    "310G Amaretti",
    7,
    "GOLDEN"
  ),
  shade(
    "huda-fauxfilter-foundation",
    "330n-baklava",
    "330N Baklava",
    8,
    "NEUTRAL"
  ),
  shade(
    "huda-fauxfilter-foundation",
    "410g-brown-sugar",
    "410G Brown Sugar",
    9,
    "GOLDEN"
  ),
  shade("huda-fauxfilter-foundation", "420g-toffee", "420G Toffee", 10, "WARM"),

  shade("mac-studio-fix-foundation", "nc35", "NC35", 7, "GOLDEN"),
  shade("mac-studio-fix-foundation", "nc40", "NC40", 8, "GOLDEN"),
  shade("mac-studio-fix-foundation", "nc42", "NC42", 9, "GOLDEN"),
  shade("mac-studio-fix-foundation", "nw43", "NW43", 9, "RED_NEUTRAL"),
  shade("mac-studio-fix-foundation", "nc44", "NC44", 10, "GOLDEN"),

  shade("fenty-pro-filtr-foundation", "290", "290", 8, "WARM"),
  shade("fenty-pro-filtr-foundation", "300", "300", 8, "NEUTRAL"),
  shade("fenty-pro-filtr-foundation", "330", "330", 9, "WARM"),
  shade("fenty-pro-filtr-foundation", "345", "345", 10, "RED_NEUTRAL"),
  shade("fenty-pro-filtr-foundation", "370", "370", 11, "RED_NEUTRAL"),

  shade(
    "tirtir-mask-fit-foundation",
    "31n-french-beige",
    "31N French Beige",
    6,
    "NEUTRAL"
  ),
  shade(
    "tirtir-mask-fit-foundation",
    "33n-macchiato",
    "33N Macchiato",
    7,
    "NEUTRAL"
  ),
  shade("tirtir-mask-fit-foundation", "35n-walnut", "35N Walnut", 8, "WARM"),
  shade(
    "tirtir-mask-fit-foundation",
    "37n-espresso",
    "37N Espresso",
    9,
    "RED_NEUTRAL"
  ),

  shade(
    "swiss-real-base-foundation",
    "05-sand-beige",
    "05 Sand Beige",
    7,
    "WARM"
  ),
  shade(
    "swiss-real-base-foundation",
    "06-amber-tan",
    "06 Amber Tan",
    8,
    "WARM"
  ),
  shade(
    "swiss-real-base-foundation",
    "07-caramel-gold",
    "07 Caramel Gold",
    9,
    "GOLDEN"
  ),
  shade(
    "swiss-real-base-foundation",
    "08-cocoa-brown",
    "08 Cocoa Brown",
    10,
    "RED_NEUTRAL"
  ),

  shade("maybelline-age-rewind-concealer", "122-sand", "122 Sand", 6, "WARM"),
  shade(
    "maybelline-age-rewind-concealer",
    "130-medium",
    "130 Medium",
    7,
    "NEUTRAL"
  ),
  shade(
    "maybelline-age-rewind-concealer",
    "142-golden",
    "142 Golden",
    8,
    "GOLDEN"
  ),
  shade(
    "maybelline-age-rewind-concealer",
    "146-caramel",
    "146 Caramel",
    9,
    "WARM"
  ),

  shade("kay-hd-concealer", "130n-vanilla", "130N Vanilla", 6, "NEUTRAL"),
  shade("kay-hd-concealer", "150y-honey", "150Y Honey", 7, "WARM"),
  shade("kay-hd-concealer", "160n-almond", "160N Almond", 8, "NEUTRAL"),
  shade("kay-hd-concealer", "170y-toffee", "170Y Toffee", 9, "WARM"),

  shade("huda-fauxfilter-concealer", "25-nougat", "2.5 Nougat", 5, "NEUTRAL"),
  shade(
    "huda-fauxfilter-concealer",
    "35-creme-brulee",
    "3.5 Creme Brulee",
    6,
    "PEACH"
  ),
  shade("huda-fauxfilter-concealer", "45-granola", "4.5 Granola", 7, "GOLDEN"),
  shade(
    "huda-fauxfilter-concealer",
    "53-toasted-almond",
    "5.3 Toasted Almond",
    8,
    "WARM"
  ),
  shade(
    "huda-fauxfilter-concealer",
    "62-hazelnut",
    "6.2 Hazelnut",
    9,
    "RED_NEUTRAL"
  ),

  shade(
    "nykaa-skin-shield-concealer",
    "golden-beige",
    "Golden Beige",
    7,
    "WARM"
  ),
  shade(
    "nykaa-skin-shield-concealer",
    "true-beige",
    "True Beige",
    8,
    "NEUTRAL"
  ),
  shade("nykaa-skin-shield-concealer", "warm-honey", "Warm Honey", 9, "GOLDEN"),
  shade(
    "nykaa-skin-shield-concealer",
    "deep-toffee",
    "Deep Toffee",
    10,
    "RED_NEUTRAL"
  ),

  shade("loreal-infallible-concealer", "314-beige", "314 Beige", 6, "NEUTRAL"),
  shade("loreal-infallible-concealer", "326-vanilla", "326 Vanilla", 7, "WARM"),
  shade("loreal-infallible-concealer", "338-honey", "338 Honey", 8, "GOLDEN"),
  shade("loreal-infallible-concealer", "342-amber", "342 Amber", 9, "WARM"),

  shade(
    "rare-brightener-concealer",
    "light-medium",
    "Light Medium",
    5,
    "NEUTRAL"
  ),
  shade("rare-brightener-concealer", "medium", "Medium", 6, "NEUTRAL"),
  shade("rare-brightener-concealer", "medium-deep", "Medium Deep", 7, "WARM"),
  shade("rare-brightener-concealer", "deep", "Deep", 9, "RED_NEUTRAL"),

  shade("fenty-retouch-concealer", "290", "290", 7, "WARM"),
  shade("fenty-retouch-concealer", "300", "300", 8, "NEUTRAL"),
  shade("fenty-retouch-concealer", "330", "330", 9, "WARM"),
  shade("fenty-retouch-concealer", "345", "345", 10, "RED_NEUTRAL"),

  shade("faces-ultime-concealer", "03-beige", "03 Beige", 6, "NEUTRAL"),
  shade("faces-ultime-concealer", "04-natural", "04 Natural", 7, "WARM"),
  shade("faces-ultime-concealer", "05-caramel", "05 Caramel", 8, "WARM"),
  shade("faces-ultime-concealer", "06-cocoa", "06 Cocoa", 10, "RED_NEUTRAL"),

  shade("mars-seal-concealer", "02-custard", "02 Custard", 6, "NEUTRAL"),
  shade("mars-seal-concealer", "03-warm-beige", "03 Warm Beige", 7, "WARM"),
  shade("mars-seal-concealer", "04-honey", "04 Honey", 8, "GOLDEN"),
  shade("mars-seal-concealer", "05-caramel", "05 Caramel", 9, "WARM"),

  shade("lakme-compact", "ivory-01", "Ivory 01", 4, "NEUTRAL"),
  shade("lakme-compact", "beige-02", "Beige 02", 6, "WARM"),
  shade("lakme-compact", "honey-03", "Honey 03", 8, "GOLDEN"),
  shade("lakme-compact", "almond-04", "Almond 04", 9, "WARM"),

  shade("mac-powder-compact", "nc35", "NC35", 7, "GOLDEN"),
  shade("mac-powder-compact", "nc40", "NC40", 8, "GOLDEN"),
  shade("mac-powder-compact", "nc42", "NC42", 9, "GOLDEN"),
  shade("mac-powder-compact", "nw43", "NW43", 9, "RED_NEUTRAL"),

  shade("sugar-compact", "fawn-focus", "Fawn Focus", 6, "NEUTRAL"),
  shade("sugar-compact", "caramel-canvas", "Caramel Canvas", 8, "WARM"),
  shade("sugar-compact", "amber-muse", "Amber Muse", 9, "GOLDEN"),
  shade("sugar-compact", "cocoa-veil", "Cocoa Veil", 10, "RED_NEUTRAL"),

  shade("swiss-corrector-palette", "peach-cancel", "Peach Cancel", 5, "PEACH", {
    colorFamily: "PEACH",
    intensity: 5
  }),
  shade(
    "swiss-corrector-palette",
    "orange-neutral",
    "Orange Neutral",
    7,
    "WARM",
    { colorFamily: "ORANGE", intensity: 7 }
  ),
  shade(
    "swiss-corrector-palette",
    "green-balance",
    "Green Balance",
    3,
    "OLIVE",
    { colorFamily: "GREEN", intensity: 3 }
  ),

  shade("fae-corrector-stick", "apricot-fade", "Apricot Fade", 5, "PEACH", {
    colorFamily: "PEACH",
    intensity: 5
  }),
  shade("fae-corrector-stick", "sunset-neutral", "Sunset Neutral", 7, "WARM", {
    colorFamily: "ORANGE",
    intensity: 7
  }),
  shade("fae-corrector-stick", "olive-calm", "Olive Calm", 3, "OLIVE", {
    colorFamily: "GREEN",
    intensity: 3
  }),

  shade("nykaa-corrector-palette", "peach-rescue", "Peach Rescue", 5, "PEACH", {
    colorFamily: "PEACH",
    intensity: 5
  }),
  shade(
    "nykaa-corrector-palette",
    "tangerine-fix",
    "Tangerine Fix",
    7,
    "WARM",
    { colorFamily: "ORANGE", intensity: 7 }
  ),
  shade(
    "nykaa-corrector-palette",
    "mint-neutralizer",
    "Mint Neutralizer",
    3,
    "OLIVE",
    { colorFamily: "GREEN", intensity: 3 }
  ),

  shade(
    "maybelline-superstay-lipstick",
    "founder",
    "Founder",
    8,
    "RED_NEUTRAL",
    { colorFamily: "RED", intensity: 8 }
  ),
  shade("maybelline-superstay-lipstick", "amazonian", "Amazonian", 7, "WARM", {
    colorFamily: "BROWN",
    intensity: 7
  }),
  shade(
    "maybelline-superstay-lipstick",
    "ground-breaker",
    "Ground Breaker",
    6,
    "NEUTRAL",
    { colorFamily: "MAUVE", intensity: 6 }
  ),
  shade("maybelline-superstay-lipstick", "dancer", "Dancer", 8, "RED_NEUTRAL", {
    colorFamily: "BERRY",
    intensity: 8
  }),

  shade(
    "huda-power-bullet-lipstick",
    "berry-red",
    "Berry Red",
    8,
    "RED_NEUTRAL",
    { colorFamily: "BERRY", intensity: 8 }
  ),
  shade(
    "huda-power-bullet-lipstick",
    "prom-night",
    "Prom Night",
    8,
    "RED_NEUTRAL",
    { colorFamily: "BERRY", intensity: 8 }
  ),
  shade(
    "huda-power-bullet-lipstick",
    "graduation-day",
    "Graduation Day",
    7,
    "WARM",
    { colorFamily: "BROWN", intensity: 7 }
  ),
  shade("huda-power-bullet-lipstick", "third-date", "Third Date", 6, "PEACH", {
    colorFamily: "ROSE",
    intensity: 6
  }),
  shade(
    "huda-power-bullet-lipstick",
    "wedding-day",
    "Wedding Day",
    9,
    "RED_NEUTRAL",
    { colorFamily: "RED", intensity: 9 }
  ),

  shade("rare-kind-words-lipstick", "gifted", "Gifted", 7, "WARM", {
    colorFamily: "BROWN",
    intensity: 7
  }),
  shade("rare-kind-words-lipstick", "creative", "Creative", 6, "NEUTRAL", {
    colorFamily: "MAUVE",
    intensity: 6
  }),
  shade("rare-kind-words-lipstick", "strong", "Strong", 8, "RED_NEUTRAL", {
    colorFamily: "RED",
    intensity: 8
  }),
  shade("rare-kind-words-lipstick", "fun", "Fun", 8, "RED_NEUTRAL", {
    colorFamily: "BERRY",
    intensity: 8
  }),

  shade("sugar-smudge-lipstick", "brink-of-pink", "Brink of Pink", 6, "PEACH", {
    colorFamily: "ROSE",
    intensity: 6
  }),
  shade("sugar-smudge-lipstick", "rust-have", "Rust Have", 7, "WARM", {
    colorFamily: "TERRACOTTA",
    intensity: 7
  }),
  shade(
    "sugar-smudge-lipstick",
    "wine-and-shine",
    "Wine and Shine",
    8,
    "COOL",
    { colorFamily: "PLUM", intensity: 8 }
  ),
  shade(
    "sugar-smudge-lipstick",
    "drop-dead-red",
    "Drop Dead Red",
    9,
    "RED_NEUTRAL",
    { colorFamily: "RED", intensity: 9 }
  ),

  shade("nykaa-matte-to-last-lipstick", "jade-rose", "Jade Rose", 6, "PEACH", {
    colorFamily: "ROSE",
    intensity: 6
  }),
  shade("nykaa-matte-to-last-lipstick", "bombae", "Bombae", 7, "WARM", {
    colorFamily: "BROWN",
    intensity: 7
  }),
  shade(
    "nykaa-matte-to-last-lipstick",
    "maharani",
    "Maharani",
    8,
    "RED_NEUTRAL",
    { colorFamily: "BERRY", intensity: 8 }
  ),
  shade("nykaa-matte-to-last-lipstick", "rakhi", "Rakhi", 9, "RED_NEUTRAL", {
    colorFamily: "RED",
    intensity: 9
  }),

  shade("faces-matte-lipstick", "captivating", "Captivating", 6, "NEUTRAL", {
    colorFamily: "MAUVE",
    intensity: 6
  }),
  shade("faces-matte-lipstick", "spice-latte", "Spice Latte", 7, "WARM", {
    colorFamily: "BROWN",
    intensity: 7
  }),
  shade("faces-matte-lipstick", "ruby-surge", "Ruby Surge", 8, "RED_NEUTRAL", {
    colorFamily: "RED",
    intensity: 8
  }),
  shade("faces-matte-lipstick", "plum-command", "Plum Command", 8, "COOL", {
    colorFamily: "PLUM",
    intensity: 8
  }),

  shade("mac-lip-liner", "spice", "Spice", 7, "WARM", {
    colorFamily: "BROWN",
    intensity: 7
  }),
  shade("mac-lip-liner", "whirl", "Whirl", 6, "NEUTRAL", {
    colorFamily: "MAUVE",
    intensity: 6
  }),
  shade("mac-lip-liner", "chestnut", "Chestnut", 8, "WARM", {
    colorFamily: "BROWN",
    intensity: 8
  }),
  shade("mac-lip-liner", "currant", "Currant", 8, "COOL", {
    colorFamily: "PLUM",
    intensity: 8
  }),

  shade("mars-lip-liner", "coffee-craft", "Coffee Craft", 7, "WARM", {
    colorFamily: "BROWN",
    intensity: 7
  }),
  shade("mars-lip-liner", "rose-twist", "Rose Twist", 6, "PEACH", {
    colorFamily: "ROSE",
    intensity: 6
  }),
  shade("mars-lip-liner", "berry-frame", "Berry Frame", 8, "RED_NEUTRAL", {
    colorFamily: "BERRY",
    intensity: 8
  }),
  shade("mars-lip-liner", "brick-outline", "Brick Outline", 8, "WARM", {
    colorFamily: "TERRACOTTA",
    intensity: 8
  }),

  shade("kay-creme-blush", "sweet-salmon", "Sweet Salmon", 5, "PEACH", {
    colorFamily: "PEACH",
    intensity: 5
  }),
  shade("kay-creme-blush", "dusty-rose", "Dusty Rose", 6, "NEUTRAL", {
    colorFamily: "ROSE",
    intensity: 6
  }),
  shade("kay-creme-blush", "bold-wine", "Bold Wine", 8, "RED_NEUTRAL", {
    colorFamily: "BERRY",
    intensity: 8
  }),

  shade("rare-soft-pinch-blush", "hope", "Hope", 5, "PEACH", {
    colorFamily: "PEACH",
    intensity: 5
  }),
  shade("rare-soft-pinch-blush", "joy", "Joy", 6, "WARM", {
    colorFamily: "CORAL",
    intensity: 6
  }),
  shade("rare-soft-pinch-blush", "grateful", "Grateful", 8, "RED_NEUTRAL", {
    colorFamily: "RED",
    intensity: 8
  }),

  shade("nykaa-powder-blush", "sunset-sizzle", "Sunset Sizzle", 5, "PEACH", {
    colorFamily: "PEACH",
    intensity: 5
  }),
  shade("nykaa-powder-blush", "berry-burst", "Berry Burst", 8, "RED_NEUTRAL", {
    colorFamily: "BERRY",
    intensity: 8
  }),
  shade("nykaa-powder-blush", "rose-rhythm", "Rose Rhythm", 6, "NEUTRAL", {
    colorFamily: "ROSE",
    intensity: 6
  }),

  shade("mac-powder-blush", "melba", "Melba", 5, "PEACH", {
    colorFamily: "PEACH",
    intensity: 5
  }),
  shade("mac-powder-blush", "raisin", "Raisin", 8, "RED_NEUTRAL", {
    colorFamily: "BERRY",
    intensity: 8
  }),
  shade("mac-powder-blush", "desert-rose", "Desert Rose", 6, "NEUTRAL", {
    colorFamily: "ROSE",
    intensity: 6
  })
];

export const MANUAL_MATCHES: ManualMatchSeed[] = [
  {
    sourceKey: "nykaa-skingenius-foundation:true-tan-04",
    targetKey: "maybelline-fit-me-foundation:228-soft-tan",
    confidenceScore: 88,
    confidenceLabel: "EXCELLENT_MATCH",
    explanation: "Very similar depth and warm undertone with comparable wear."
  },
  {
    sourceKey: "nykaa-skingenius-foundation:true-tan-04",
    targetKey: "kay-hydrating-foundation:165n-tan",
    confidenceScore: 84,
    confidenceLabel: "STRONG_MATCH",
    explanation:
      "Close depth with slightly more neutral balance and hydrating finish."
  },
  {
    sourceKey: "huda-power-bullet-lipstick:berry-red",
    targetKey: "rare-kind-words-lipstick:fun",
    confidenceScore: 83,
    confidenceLabel: "STRONG_MATCH",
    explanation:
      "Closest berry-red matte profile with similar saturation and depth."
  },
  {
    sourceKey: "huda-power-bullet-lipstick:prom-night",
    targetKey: "rare-kind-words-lipstick:fun",
    confidenceScore: 82,
    confidenceLabel: "STRONG_MATCH",
    explanation:
      "Both are rich berry-red matte statements with similar intensity."
  },
  {
    sourceKey: "huda-power-bullet-lipstick:prom-night",
    targetKey: "nykaa-matte-to-last-lipstick:maharani",
    confidenceScore: 79,
    confidenceLabel: "STRONG_MATCH",
    explanation: "Closest affordable berry-toned matte alternative."
  },
  {
    sourceKey: "huda-fauxfilter-concealer:53-toasted-almond",
    targetKey: "fenty-retouch-concealer:300",
    confidenceScore: 81,
    confidenceLabel: "STRONG_MATCH",
    explanation: "Close medium-deep depth and similar neutral-warm direction."
  }
];
