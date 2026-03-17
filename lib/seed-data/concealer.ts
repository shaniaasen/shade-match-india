import { ConcealerUseCase, Undertone } from "@prisma/client";
import { ProductSeed } from "@/lib/seed-data/catalog";
import { normalizeConcealerShade } from "@/lib/concealer/normalization";
import { getCuratedComplexionSwatchHex } from "@/lib/swatch/complexion-curated";

export type ConcealerShadeSeed = {
  productKey: string;
  displayName: string;
  manualUndertone?: Undertone;
  manualDepth?: number;
  swatchHex?: string;
  concealerUseCase?: ConcealerUseCase;
  brighteningOffset?: number;
  isCorrectorLike?: boolean;
  sourceNote?: string;
  isExactRetailShadeName?: boolean;
};

export const CONCEALER_PRODUCTS: ProductSeed[] = [
  {
    key: "maybelline-age-rewind-eraser-concealer",
    brandSlug: "maybelline",
    name: "Instant Age Rewind Eraser Concealer",
    slug: "instant-age-rewind-eraser-concealer",
    category: "CONCEALER",
    finish: "NATURAL",
    coverage: "BUILDABLE",
    skinTypeTags: ["COMBINATION", "DRY", "NORMAL"],
    formulaNotes: "Creamy concealer for spot and under-eye use",
    basePrice: 729,
    retailer: "Nykaa"
  },
  {
    key: "loreal-infallible-full-wear-more-than-concealer",
    brandSlug: "loreal-paris",
    name: "Infallible Full Wear More Than Concealer",
    slug: "infallible-full-wear-more-than-concealer",
    category: "CONCEALER",
    finish: "MATTE",
    coverage: "FULL",
    skinTypeTags: ["COMBINATION", "OILY", "NORMAL"],
    formulaNotes: "High-coverage concealer for spot-conceal and brightening",
    basePrice: 950,
    retailer: "Nykaa"
  },
  {
    key: "huda-faux-filter-concealer",
    brandSlug: "huda-beauty",
    name: "Faux Filter Concealer",
    slug: "faux-filter-concealer",
    category: "CONCEALER",
    finish: "SOFT_MATTE",
    coverage: "FULL",
    skinTypeTags: ["COMBINATION", "OILY", "NORMAL"],
    basePrice: 2850,
    retailer: "Tira"
  },
  {
    key: "mac-studio-radiance-24hr-concealer",
    brandSlug: "mac",
    name: "Studio Radiance 24HR Luminous Lift Concealer",
    slug: "studio-radiance-24hr-luminous-lift-concealer",
    category: "CONCEALER",
    finish: "RADIANT",
    coverage: "MEDIUM",
    skinTypeTags: ["DRY", "NORMAL", "COMBINATION"],
    basePrice: 3200,
    retailer: "Nykaa"
  },
  {
    key: "kay-soft-matte-full-coverage-concealer",
    brandSlug: "kay-beauty",
    name: "Soft Matte Full Coverage Concealer",
    slug: "soft-matte-full-coverage-concealer",
    category: "CONCEALER",
    finish: "SOFT_MATTE",
    coverage: "FULL",
    skinTypeTags: ["COMBINATION", "OILY", "NORMAL"],
    basePrice: 899,
    retailer: "Nykaa"
  },
  {
    key: "fenty-were-even-concealer",
    brandSlug: "fenty-beauty",
    name: "We're Even Hydrating Longwear Concealer",
    slug: "were-even-hydrating-longwear-concealer",
    category: "CONCEALER",
    finish: "NATURAL",
    coverage: "MEDIUM",
    skinTypeTags: ["NORMAL", "DRY", "COMBINATION"],
    basePrice: 2850,
    retailer: "Sephora India"
  },
  {
    key: "rare-liquid-touch-brightening-concealer",
    brandSlug: "rare-beauty",
    name: "Liquid Touch Brightening Concealer",
    slug: "liquid-touch-brightening-concealer",
    category: "CONCEALER",
    finish: "RADIANT",
    coverage: "BUILDABLE",
    skinTypeTags: ["NORMAL", "DRY", "COMBINATION"],
    basePrice: 2600,
    retailer: "Sephora India"
  },
  {
    key: "mars-spf50-cancel-concealer",
    brandSlug: "mars",
    name: "SPF50 PA++++ Cancel Concealer",
    slug: "spf50-pa-cancel-concealer",
    category: "CONCEALER",
    finish: "NATURAL",
    coverage: "MEDIUM",
    skinTypeTags: ["COMBINATION", "NORMAL", "OILY"],
    basePrice: 299,
    retailer: "Amazon India"
  },
  {
    key: "nykaa-matte-to-last-concealer",
    brandSlug: "nykaa",
    name: "Matte To Last Full Coverage Liquid Concealer",
    slug: "matte-to-last-full-coverage-liquid-concealer",
    category: "CONCEALER",
    finish: "MATTE",
    coverage: "FULL",
    skinTypeTags: ["COMBINATION", "OILY", "NORMAL"],
    basePrice: 699,
    retailer: "Nykaa"
  },
  {
    key: "faces-high-cover-concealer",
    brandSlug: "faces-canada",
    name: "High Cover Concealer",
    slug: "high-cover-concealer",
    category: "CONCEALER",
    finish: "NATURAL",
    coverage: "FULL",
    skinTypeTags: ["COMBINATION", "NORMAL", "OILY"],
    basePrice: 549,
    retailer: "Amazon India"
  }
];

const maybellineShades: ConcealerShadeSeed[] = [
  {
    productKey: "maybelline-age-rewind-eraser-concealer",
    displayName: "Caramel",
    manualDepth: 9,
    manualUndertone: "WARM",
    concealerUseCase: "SKIN_MATCH"
  },
  {
    productKey: "maybelline-age-rewind-eraser-concealer",
    displayName: "122 Sand",
    manualDepth: 6,
    manualUndertone: "WARM",
    concealerUseCase: "SKIN_MATCH"
  },
  {
    productKey: "maybelline-age-rewind-eraser-concealer",
    displayName: "Ivory",
    manualDepth: 3,
    manualUndertone: "NEUTRAL",
    concealerUseCase: "BRIGHTENING",
    brighteningOffset: 1
  },
  {
    productKey: "maybelline-age-rewind-eraser-concealer",
    displayName: "Fair",
    manualDepth: 2,
    manualUndertone: "NEUTRAL",
    concealerUseCase: "BRIGHTENING",
    brighteningOffset: 1
  },
  {
    productKey: "maybelline-age-rewind-eraser-concealer",
    displayName: "Light",
    manualDepth: 4,
    manualUndertone: "NEUTRAL",
    concealerUseCase: "BRIGHTENING",
    brighteningOffset: 1
  },
  {
    productKey: "maybelline-age-rewind-eraser-concealer",
    displayName: "Medium",
    manualDepth: 6,
    manualUndertone: "NEUTRAL",
    concealerUseCase: "SKIN_MATCH"
  },
  {
    productKey: "maybelline-age-rewind-eraser-concealer",
    displayName: "Honey",
    manualDepth: 8,
    manualUndertone: "GOLDEN",
    concealerUseCase: "SKIN_MATCH"
  },
  {
    productKey: "maybelline-age-rewind-eraser-concealer",
    displayName: "150 Neutralizer",
    manualDepth: 5,
    manualUndertone: "PEACH",
    concealerUseCase: "CORRECTING",
    isCorrectorLike: true,
    sourceNote: "Neutralizer shade; correction-adjacent use case"
  },
  {
    productKey: "maybelline-age-rewind-eraser-concealer",
    displayName: "Butterscotch",
    manualDepth: 10,
    manualUndertone: "GOLDEN",
    concealerUseCase: "SKIN_MATCH"
  }
];

const lorealShades: ConcealerShadeSeed[] = [
  {
    productKey: "loreal-infallible-full-wear-more-than-concealer",
    displayName: "308",
    manualDepth: 5,
    manualUndertone: "NEUTRAL",
    concealerUseCase: "BRIGHTENING",
    brighteningOffset: 1
  },
  {
    productKey: "loreal-infallible-full-wear-more-than-concealer",
    displayName: "309",
    manualDepth: 6,
    manualUndertone: "WARM",
    concealerUseCase: "SKIN_MATCH"
  },
  {
    productKey: "loreal-infallible-full-wear-more-than-concealer",
    displayName: "312",
    manualDepth: 7,
    manualUndertone: "NEUTRAL",
    concealerUseCase: "SKIN_MATCH"
  },
  {
    productKey: "loreal-infallible-full-wear-more-than-concealer",
    displayName: "314",
    manualDepth: 8,
    manualUndertone: "WARM",
    concealerUseCase: "SKIN_MATCH"
  },
  {
    productKey: "loreal-infallible-full-wear-more-than-concealer",
    displayName: "317",
    manualDepth: 9,
    manualUndertone: "GOLDEN",
    concealerUseCase: "SKIN_MATCH"
  }
];

const hudaShades: ConcealerShadeSeed[] = [
  {
    productKey: "huda-faux-filter-concealer",
    displayName: "Toasted Almond",
    manualDepth: 8,
    manualUndertone: "WARM"
  },
  {
    productKey: "huda-faux-filter-concealer",
    displayName: "Nougat",
    manualDepth: 6,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "huda-faux-filter-concealer",
    displayName: "Coconut Flakes",
    manualDepth: 4,
    manualUndertone: "NEUTRAL",
    concealerUseCase: "BRIGHTENING",
    brighteningOffset: 1
  },
  {
    productKey: "huda-faux-filter-concealer",
    displayName: "Sugar Biscuit",
    manualDepth: 5,
    manualUndertone: "WARM",
    concealerUseCase: "BRIGHTENING",
    brighteningOffset: 1
  },
  {
    productKey: "huda-faux-filter-concealer",
    displayName: "Graham Cracker",
    manualDepth: 6,
    manualUndertone: "GOLDEN"
  },
  {
    productKey: "huda-faux-filter-concealer",
    displayName: "Cookie Dough",
    manualDepth: 7,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "huda-faux-filter-concealer",
    displayName: "Granola",
    manualDepth: 7,
    manualUndertone: "GOLDEN"
  },
  {
    productKey: "huda-faux-filter-concealer",
    displayName: "Caramel Corn",
    manualDepth: 9,
    manualUndertone: "WARM"
  },
  {
    productKey: "huda-faux-filter-concealer",
    displayName: "Praline",
    manualDepth: 9,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "huda-faux-filter-concealer",
    displayName: "Salted Caramel",
    manualDepth: 10,
    manualUndertone: "GOLDEN"
  }
];

const macShades = [
  "NC15",
  "NC11.5",
  "NW10",
  "NW13",
  "NW15",
  "NC10",
  "NC27",
  "NC42",
  "NC44",
  "NC47",
  "NW20",
  "NW25",
  "NW30",
  "NW43",
  "NW45",
  "NC50",
  "NC20",
  "NC25",
  "NC30",
  "NC35",
  "NC37",
  "NC40",
  "NC45",
  "NW35",
  "NW40"
];

const kayShades = [
  "100Y Light",
  "110N Light",
  "120P Light",
  "130P Medium",
  "140Y Medium",
  "150N Medium",
  "160N Medium",
  "170P Tan",
  "175Y Tan",
  "180P Deep"
];

const fentyShades = [
  "100C",
  "105W",
  "110N",
  "120C",
  "125W",
  "130N",
  "140C",
  "145W",
  "150N",
  "160C",
  "170W",
  "175N",
  "180C",
  "190W",
  "200N",
  "205W",
  "210N",
  "220W",
  "230N",
  "235C",
  "240W",
  "250N",
  "255C",
  "260W",
  "270N",
  "280W",
  "290N",
  "300W",
  "310N",
  "315C",
  "320W",
  "330N",
  "335W",
  "340N",
  "345C",
  "350W",
  "360N",
  "370W",
  "380N",
  "385C",
  "390W",
  "400N",
  "410W",
  "420N",
  "430W",
  "440N",
  "450W",
  "460N",
  "470W",
  "490N"
];

const rareShades = [
  "100W",
  "110N",
  "120C",
  "130N",
  "140W",
  "150C",
  "160N",
  "170W",
  "180C",
  "190N",
  "200W",
  "210N",
  "220C",
  "230N",
  "240W",
  "250C",
  "260N",
  "270W",
  "280C",
  "290N",
  "300W",
  "310N",
  "320C",
  "330N",
  "340W",
  "350C",
  "360N",
  "370W",
  "380C",
  "390N",
  "400W",
  "410N",
  "420C",
  "430N",
  "440W",
  "450C",
  "460N",
  "470W",
  "480C",
  "490N",
  "500W",
  "510N",
  "520C",
  "530N",
  "540W",
  "550C",
  "560N",
  "570W"
];

const marsShades: ConcealerShadeSeed[] = [
  {
    productKey: "mars-spf50-cancel-concealer",
    displayName: "01 Veil",
    manualDepth: 3,
    manualUndertone: "NEUTRAL",
    concealerUseCase: "BRIGHTENING",
    brighteningOffset: 1
  },
  {
    productKey: "mars-spf50-cancel-concealer",
    displayName: "02 Yellow",
    manualDepth: 5,
    manualUndertone: "GOLDEN",
    concealerUseCase: "CORRECTING",
    isCorrectorLike: true,
    sourceNote: "Yellow correction-adjacent concealer shade"
  },
  {
    productKey: "mars-spf50-cancel-concealer",
    displayName: "03 Dreamy Beige",
    manualDepth: 6,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "mars-spf50-cancel-concealer",
    displayName: "04 Natural Charm",
    manualDepth: 7,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "mars-spf50-cancel-concealer",
    displayName: "05 Sandstone",
    manualDepth: 7,
    manualUndertone: "WARM"
  },
  {
    productKey: "mars-spf50-cancel-concealer",
    displayName: "06 Honey Glow",
    manualDepth: 8,
    manualUndertone: "GOLDEN"
  },
  {
    productKey: "mars-spf50-cancel-concealer",
    displayName: "07 Caramel Charm",
    manualDepth: 9,
    manualUndertone: "WARM"
  },
  {
    productKey: "mars-spf50-cancel-concealer",
    displayName: "08 Espresso Elegance",
    manualDepth: 11,
    manualUndertone: "RED_NEUTRAL"
  },
  {
    productKey: "mars-spf50-cancel-concealer",
    displayName: "Vanilla Beige",
    manualDepth: 5,
    manualUndertone: "NEUTRAL",
    concealerUseCase: "BRIGHTENING",
    brighteningOffset: 1
  },
  {
    productKey: "mars-spf50-cancel-concealer",
    displayName: "Toffee Radiant",
    manualDepth: 10,
    manualUndertone: "WARM"
  },
  {
    productKey: "mars-spf50-cancel-concealer",
    displayName: "09 Orange",
    manualDepth: 7,
    manualUndertone: "PEACH",
    concealerUseCase: "CORRECTING",
    isCorrectorLike: true,
    sourceNote: "Orange correction-adjacent concealer shade"
  }
];

const nykaaShades: ConcealerShadeSeed[] = [
  {
    productKey: "nykaa-matte-to-last-concealer",
    displayName: "01Y Light",
    manualDepth: 3,
    manualUndertone: "GOLDEN",
    concealerUseCase: "BRIGHTENING",
    brighteningOffset: 1
  },
  {
    productKey: "nykaa-matte-to-last-concealer",
    displayName: "02N Light",
    manualDepth: 4,
    manualUndertone: "NEUTRAL",
    concealerUseCase: "BRIGHTENING",
    brighteningOffset: 1
  },
  {
    productKey: "nykaa-matte-to-last-concealer",
    displayName: "03P Light",
    manualDepth: 4,
    manualUndertone: "PEACH",
    concealerUseCase: "BRIGHTENING",
    brighteningOffset: 1
  },
  {
    productKey: "nykaa-matte-to-last-concealer",
    displayName: "04P Medium",
    manualDepth: 6,
    manualUndertone: "PEACH"
  },
  {
    productKey: "nykaa-matte-to-last-concealer",
    displayName: "05Y Medium",
    manualDepth: 7,
    manualUndertone: "GOLDEN"
  },
  {
    productKey: "nykaa-matte-to-last-concealer",
    displayName: "06N Medium",
    manualDepth: 7,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "nykaa-matte-to-last-concealer",
    displayName: "07Y Deep",
    manualDepth: 9,
    manualUndertone: "GOLDEN"
  },
  {
    productKey: "nykaa-matte-to-last-concealer",
    displayName: "08P Deep",
    manualDepth: 10,
    manualUndertone: "PEACH"
  },
  {
    productKey: "nykaa-matte-to-last-concealer",
    displayName: "09N Deep",
    manualDepth: 10,
    manualUndertone: "NEUTRAL",
    concealerUseCase: "SKIN_MATCH"
  }
];

const facesShades: ConcealerShadeSeed[] = [
  {
    productKey: "faces-high-cover-concealer",
    displayName: "Caramel Crunch 03",
    manualDepth: 9,
    manualUndertone: "WARM"
  },
  {
    productKey: "faces-high-cover-concealer",
    displayName: "Honey Creme 02",
    manualDepth: 7,
    manualUndertone: "GOLDEN"
  },
  {
    productKey: "faces-high-cover-concealer",
    displayName: "Sand Beige 01",
    manualDepth: 5,
    manualUndertone: "NEUTRAL",
    concealerUseCase: "BRIGHTENING",
    brighteningOffset: 1
  },
  {
    productKey: "faces-high-cover-concealer",
    displayName: "Toffee Love 04",
    manualDepth: 10,
    manualUndertone: "WARM"
  }
];

function toShades(productKey: string, entries: string[]): ConcealerShadeSeed[] {
  return entries.map((displayName) => ({ productKey, displayName }));
}

const CONCEALER_SHADES_RAW: ConcealerShadeSeed[] = [
  ...maybellineShades,
  ...lorealShades,
  ...hudaShades,
  ...toShades("mac-studio-radiance-24hr-concealer", macShades),
  ...toShades("kay-soft-matte-full-coverage-concealer", kayShades),
  ...toShades("fenty-were-even-concealer", fentyShades),
  ...rareShades.map((displayName) => ({
    productKey: "rare-liquid-touch-brightening-concealer",
    displayName,
    concealerUseCase: "BRIGHTENING" as ConcealerUseCase,
    brighteningOffset: 1
  })),
  ...marsShades,
  ...nykaaShades,
  ...facesShades
];

export const CONCEALER_SHADES: ConcealerShadeSeed[] = CONCEALER_SHADES_RAW.map(
  (shade) => {
    if (shade.swatchHex) return shade;

    const product = CONCEALER_PRODUCTS.find(
      (entry) => entry.key === shade.productKey
    );
    if (!product) return shade;

    const normalized = normalizeConcealerShade({
      brandSlug: product.brandSlug,
      productSlug: product.slug,
      shadeName: shade.displayName,
      manualDepth: shade.manualDepth,
      manualUndertone: shade.manualUndertone,
      concealerUseCase: shade.concealerUseCase,
      brighteningOffset: shade.brighteningOffset,
      isCorrectorLike: shade.isCorrectorLike,
      sourceNote: shade.sourceNote
    });

    return {
      ...shade,
      swatchHex: getCuratedComplexionSwatchHex({
        category: "CONCEALER",
        brandSlug: product.brandSlug,
        productSlug: product.slug,
        shadeName: shade.displayName,
        normalizedDepth: normalized.depthNumber,
        undertone: normalized.undertone,
        isCorrectorLike: normalized.isCorrectorLike,
        concealerUseCase: normalized.concealerUseCase
      })
    };
  }
);
