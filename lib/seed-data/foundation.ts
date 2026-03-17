import { ProductSeed } from "@/lib/seed-data/catalog";
import { Undertone } from "@prisma/client";
import { normalizeFoundationShade } from "@/lib/foundation/normalization";
import { getCuratedComplexionSwatchHex } from "@/lib/swatch/complexion-curated";

export type FoundationShadeSeed = {
  productKey: string;
  displayName: string;
  manualUndertone?: Undertone;
  manualDepth?: number;
  swatchHex?: string;
  oxidizesSlightly?: boolean;
  sourceNote?: string;
  isExactRetailShadeName?: boolean;
};

export const FOUNDATION_PRODUCTS: ProductSeed[] = [
  {
    key: "fenty-softlit-foundation",
    brandSlug: "fenty-beauty",
    name: "Soft'Lit Naturally Luminous Foundation",
    slug: "softlit-naturally-luminous-foundation",
    category: "FOUNDATION",
    finish: "RADIANT",
    coverage: "MEDIUM",
    skinTypeTags: ["NORMAL", "DRY", "COMBINATION"],
    formulaNotes: "Naturally luminous medium coverage finish",
    basePrice: 3650,
    retailer: "Sephora India"
  },
  {
    key: "huda-easy-blur-foundation-mini",
    brandSlug: "huda-beauty",
    name: "Easy Blur Foundation Mini",
    slug: "easy-blur-foundation-mini",
    category: "FOUNDATION",
    finish: "NATURAL",
    coverage: "MEDIUM",
    skinTypeTags: ["NORMAL", "COMBINATION", "OILY"],
    formulaNotes: "Blurring medium coverage finish",
    basePrice: 1990,
    retailer: "Tira"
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
    formulaNotes: "Hydrating skin-like finish",
    basePrice: 1200,
    retailer: "Nykaa"
  },
  {
    key: "loreal-infallible-fresh-wear-foundation",
    brandSlug: "loreal-paris",
    name: "Infallible 32H Fresh Wear Foundation",
    slug: "infallible-32h-fresh-wear-foundation",
    category: "FOUNDATION",
    finish: "NATURAL",
    coverage: "MEDIUM",
    skinTypeTags: ["NORMAL", "COMBINATION", "OILY"],
    basePrice: 1199,
    retailer: "Nykaa"
  },
  {
    key: "loreal-infallible-cushion-foundation",
    brandSlug: "loreal-paris",
    name: "Infallible Cushion Foundation, 24H Flawless Coverage",
    slug: "infallible-cushion-foundation-24h-flawless-coverage",
    category: "FOUNDATION",
    finish: "RADIANT",
    coverage: "BUILDABLE",
    skinTypeTags: ["NORMAL", "COMBINATION", "DRY"],
    basePrice: 1499,
    retailer: "Nykaa"
  },
  {
    key: "mac-studio-fix-fluid-mini",
    brandSlug: "mac",
    name: "Studio Fix Fluid SPF 15 Mini Soft Matte Foundation With Hyaluronic Acid",
    slug: "studio-fix-fluid-spf-15-mini-soft-matte-foundation-with-hyaluronic-acid",
    category: "FOUNDATION",
    finish: "SOFT_MATTE",
    coverage: "FULL",
    skinTypeTags: ["COMBINATION", "OILY", "NORMAL"],
    basePrice: 2500,
    retailer: "Nykaa"
  },
  {
    key: "maybelline-fit-me-16h-foundation",
    brandSlug: "maybelline",
    name: "Fit Me Matte+Poreless 16H Oil Control Foundation With SPF 22 PA++",
    slug: "fit-me-matte-poreless-16h-oil-control-foundation-spf-22-pa++",
    category: "FOUNDATION",
    finish: "MATTE",
    coverage: "MEDIUM",
    skinTypeTags: ["OILY", "COMBINATION", "NORMAL"],
    basePrice: 699,
    retailer: "Nykaa"
  },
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
    key: "nykaa-all-day-matte-foundation",
    brandSlug: "nykaa",
    name: "All Day Matte Long Wear Liquid Foundation",
    slug: "all-day-matte-long-wear-liquid-foundation",
    category: "FOUNDATION",
    finish: "MATTE",
    coverage: "MEDIUM",
    skinTypeTags: ["COMBINATION", "OILY", "NORMAL"],
    basePrice: 699,
    retailer: "Nykaa"
  },
  {
    key: "tirtir-mask-fit-red-cushion",
    brandSlug: "tirtir",
    name: "Mask Fit Red Cushion",
    slug: "mask-fit-red-cushion",
    category: "FOUNDATION",
    finish: "RADIANT",
    coverage: "BUILDABLE",
    skinTypeTags: ["NORMAL", "DRY", "COMBINATION"],
    basePrice: 2499,
    retailer: "Tira"
  }
];

const fentyCodes = [
  "100",
  "110",
  "120",
  "125",
  "130",
  "140",
  "150",
  "160",
  "170",
  "175",
  "185",
  "190",
  "200",
  "210",
  "220",
  "225",
  "230",
  "235",
  "240",
  "250",
  "260",
  "265",
  "280",
  "290",
  "295",
  "300",
  "310",
  "315",
  "330",
  "335",
  "345",
  "350",
  "360",
  "370",
  "385",
  "390",
  "400",
  "410",
  "420",
  "425",
  "430",
  "440",
  "445",
  "450",
  "470",
  "480",
  "485",
  "490",
  "495",
  "498"
];

const hudaShades = [
  "Latte 300N",
  "Cashew 140G",
  "Macaroon 230N",
  "Macchiato 400G",
  "Custard 220N",
  "Ganache 560R",
  "Chai 210B",
  "Iced Frappe 305C",
  "Toasted Coconut 240N",
  "Chocolate Swirl 570W",
  "Cream Puff 260W",
  "Creme Brulee 150G",
  "Amaretti 310G",
  "Mocha 500G",
  "Gingerbread 430N",
  "Baklava 340G",
  "Vanilla 120B",
  "Golden Milk 307N",
  "Hot Fudge 550R",
  "Milkshake 100B",
  "Angel Food 110N",
  "TresLeches 320G",
  "Cheesecake 250G",
  "Shortbread 200B",
  "Butter Pecan 330N",
  "Pistachio Cream 425N",
  "Espresso 600N",
  "Apple Pie 255B",
  "Cinnamon 440G",
  "Dulce De Leche 350G",
  "Toffee 420G",
  "Cocoa 510R",
  "Peanut Butter 455R",
  "Creme Caramel 355N",
  "Truffle Cake 580N",
  "Chocolate Mousse 450G"
];

const kayShades = [
  "110N Light",
  "120Y Light",
  "130Y Medium",
  "135N Medium",
  "140P Medium",
  "145W Medium",
  "150N Tan",
  "155Y Tan",
  "160P Tan",
  "165N Tan",
  "170Y Tan",
  "175N Deep",
  "180W Deep",
  "185N Deep",
  "190Y Deep"
];

const lorealFreshWearShades = [
  "20 Ivory",
  "120 Vanilla",
  "130 True Beige",
  "140 Golden Beige",
  "200 Golden Sand",
  "220 Sable",
  "230 Radiant Honey",
  "250 Sun Beige",
  "300 Amber",
  "320 Caramel Toffee",
  "330 Toffee",
  "355 Cocoa"
];

const macShades = [
  "NC15",
  "NC40",
  "NC35",
  "NC37",
  "NC25",
  "NC30",
  "NC45",
  "NC20",
  "NC42",
  "NC41"
];

const maybellineShadesDetailed: FoundationShadeSeed[] = [
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "128 Warm Nude",
    manualDepth: 5,
    manualUndertone: "WARM"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "Natural Buff",
    manualDepth: 7,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "260",
    manualDepth: 8,
    manualUndertone: "WARM"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "329",
    manualDepth: 9,
    manualUndertone: "WARM"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "339",
    manualDepth: 10,
    manualUndertone: "RED_NEUTRAL"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "115 Ivory",
    manualDepth: 3,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "118 Light Beige",
    manualDepth: 4,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "125 Nude Beige",
    manualDepth: 5,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "Classic Ivory",
    manualDepth: 4,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "220 Natural Beige",
    manualDepth: 6,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "228 Soft Tan",
    manualDepth: 7,
    manualUndertone: "WARM"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "310 Sun Beige",
    manualDepth: 8,
    manualUndertone: "WARM"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "330 Toffee",
    manualDepth: 9,
    manualUndertone: "WARM"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "332 Golden Caramel",
    manualDepth: 9,
    manualUndertone: "GOLDEN"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "340 Cappuccino",
    manualDepth: 10,
    manualUndertone: "RED_NEUTRAL"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "123 Soft Nude",
    manualDepth: 5,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "312 Golden",
    manualDepth: 8,
    manualUndertone: "GOLDEN"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "326 Warm Tan",
    manualDepth: 9,
    manualUndertone: "WARM"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "126 Light Pecan",
    manualDepth: 5,
    manualUndertone: "GOLDEN"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "127 Golden Honey",
    manualDepth: 6,
    manualUndertone: "GOLDEN"
  },
  {
    productKey: "maybelline-fit-me-16h-foundation",
    displayName: "137 Golden Tan",
    manualDepth: 7,
    manualUndertone: "GOLDEN"
  }
];

const nykaaSkingeniusShades = [
  "Pure Ivory 01",
  "Almond Beige 02",
  "Warm Sand 03",
  "True Tan 04",
  "Golden Honey 05",
  "Caramel Glow 06",
  "Spice Tan 07",
  "Toasted Almond 08",
  "Cocoa Truffle 09",
  "Rich Espresso 10"
];

const nykaaAllDayMatteShades = [
  "Cashew 03",
  "Vanilla 02",
  "Petal 04",
  "Biscuit 05",
  "Nutmeg 09",
  "Maple 10",
  "Hazelnut 12",
  "Honey 13",
  "Coffee 14",
  "Chestnut 15",
  "Ivory 01",
  "Beige 06",
  "Sand 07",
  "Olive 08",
  "Mocha 11"
];

const lorealCushionShadesDetailed: FoundationShadeSeed[] = [
  {
    productKey: "loreal-infallible-cushion-foundation",
    displayName: "N 250",
    manualDepth: 7,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "loreal-infallible-cushion-foundation",
    displayName: "N 127",
    manualDepth: 4,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "loreal-infallible-cushion-foundation",
    displayName: "N 140",
    manualDepth: 5,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "loreal-infallible-cushion-foundation",
    displayName: "N 100",
    manualDepth: 3,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "loreal-infallible-cushion-foundation",
    displayName: "W 260",
    manualDepth: 8,
    manualUndertone: "WARM"
  },
  {
    productKey: "loreal-infallible-cushion-foundation",
    displayName: "C 300",
    manualDepth: 9,
    manualUndertone: "COOL"
  },
  {
    productKey: "loreal-infallible-cushion-foundation",
    displayName: "C 320",
    manualDepth: 10,
    manualUndertone: "COOL"
  },
  {
    productKey: "loreal-infallible-cushion-foundation",
    displayName: "N 365",
    manualDepth: 9,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "loreal-infallible-cushion-foundation",
    displayName: "N 384",
    manualDepth: 10,
    manualUndertone: "NEUTRAL"
  },
  {
    productKey: "loreal-infallible-cushion-foundation",
    displayName: "W 257",
    manualDepth: 8,
    manualUndertone: "WARM"
  }
];

const tirtirShades = [
  "25N Mocha",
  "24W Soft Beige",
  "21W Natural Ivory",
  "29N Natural Beige",
  "21C Cool Ivory",
  "21N Ivory",
  "18G",
  "31N French Beige",
  "24N Latte",
  "27C Cool Beige",
  "34C Amber",
  "13N Fair Ivory",
  "51N Fudge",
  "27N Camel",
  "17C Porcelain",
  "55N Espresso",
  "17N Vanilla",
  "23N Sand",
  "43N Deep Cocoa",
  "33W Ginger",
  "33N Macchiato",
  "37C Almond",
  "17W French Vanilla",
  "34N Pecan",
  "15C Fair Porcelain",
  "35N Walnut",
  "30N Rich Honey",
  "40N Cinnamon",
  "33C Hazel",
  "13C Fair",
  "34W Toffee"
];

function toFoundationShades(
  productKey: string,
  shades: Array<string | Omit<FoundationShadeSeed, "productKey">>
): FoundationShadeSeed[] {
  return shades.map((entry) => {
    if (typeof entry === "string") {
      return {
        productKey,
        displayName: entry,
        sourceNote:
          entry === "18G"
            ? "Incomplete upstream shade label retained for catalog integrity"
            : undefined,
        isExactRetailShadeName: entry !== "18G"
      };
    }

    return {
      ...entry,
      productKey
    };
  });
}

const FOUNDATION_SHADES_RAW: FoundationShadeSeed[] = [
  ...toFoundationShades("fenty-softlit-foundation", fentyCodes),
  ...toFoundationShades("huda-easy-blur-foundation-mini", hudaShades),
  ...toFoundationShades("kay-hydrating-foundation", kayShades),
  ...toFoundationShades(
    "loreal-infallible-fresh-wear-foundation",
    lorealFreshWearShades
  ),
  ...lorealCushionShadesDetailed,
  ...toFoundationShades("mac-studio-fix-fluid-mini", macShades),
  ...maybellineShadesDetailed,
  ...toFoundationShades("nykaa-skingenius-foundation", nykaaSkingeniusShades),
  ...toFoundationShades(
    "nykaa-all-day-matte-foundation",
    nykaaAllDayMatteShades
  ),
  ...toFoundationShades("tirtir-mask-fit-red-cushion", tirtirShades)
];

export const FOUNDATION_SHADES: FoundationShadeSeed[] =
  FOUNDATION_SHADES_RAW.map((shade) => {
    if (shade.swatchHex) return shade;

    const product = FOUNDATION_PRODUCTS.find(
      (entry) => entry.key === shade.productKey
    );
    if (!product) return shade;

    const normalized = normalizeFoundationShade({
      brandSlug: product.brandSlug,
      productSlug: product.slug,
      shadeName: shade.displayName,
      manualDepth: shade.manualDepth,
      manualUndertone: shade.manualUndertone,
      sourceNote: shade.sourceNote,
      oxidizesSlightly: shade.oxidizesSlightly
    });

    return {
      ...shade,
      swatchHex: getCuratedComplexionSwatchHex({
        category: "FOUNDATION",
        brandSlug: product.brandSlug,
        productSlug: product.slug,
        shadeName: shade.displayName,
        normalizedDepth: normalized.depthNumber,
        undertone: normalized.undertone
      })
    };
  });
