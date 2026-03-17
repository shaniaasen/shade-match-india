import {
  Category,
  CoverageType,
  FinishType,
  SkinTypeTag,
  Undertone
} from "@prisma/client";
import {
  LipstickColorFamily,
  normalizeLipstickShade
} from "@/lib/lipstick/normalization";
import type { ProductSeed, RetailerName } from "@/lib/seed-data/catalog";

type LipstickProductSeed = ProductSeed;

export type LipstickShadeSeed = {
  productKey: string;
  displayName: string;
  manualFamily?: LipstickColorFamily;
  manualSubFamily?: string;
  manualToneDepth?: number;
  manualUndertoneBias?: Undertone;
  swatchHex: string;
  sourceNote?: string;
  isExactRetailShadeName?: boolean;
};

const LIPSTICK_SKIN_TYPES: SkinTypeTag[] = ["NORMAL"];

function lipstickProduct(input: {
  key: string;
  brandSlug: string;
  name: string;
  slug: string;
  finish: FinishType;
  coverage?: CoverageType;
  basePrice: number;
  retailer: RetailerName;
  formulaNotes?: string;
}): LipstickProductSeed {
  return {
    key: input.key,
    brandSlug: input.brandSlug,
    name: input.name,
    slug: input.slug,
    category: Category.LIPSTICK,
    finish: input.finish,
    coverage: input.coverage ?? CoverageType.FULL,
    skinTypeTags: LIPSTICK_SKIN_TYPES,
    basePrice: input.basePrice,
    retailer: input.retailer,
    formulaNotes: input.formulaNotes
  };
}

function lipstickShade(
  productKey: string,
  productSlug: string,
  finish: FinishType,
  displayName: string,
  profile?: Pick<
    LipstickShadeSeed,
    | "manualFamily"
    | "manualSubFamily"
    | "manualToneDepth"
    | "manualUndertoneBias"
    | "sourceNote"
    | "isExactRetailShadeName"
  >
): LipstickShadeSeed {
  const normalized = normalizeLipstickShade({
    brandSlug: "",
    productSlug,
    shadeName: displayName,
    finish,
    manualFamily: profile?.manualFamily,
    manualSubFamily: profile?.manualSubFamily,
    manualToneDepth: profile?.manualToneDepth,
    manualUndertoneBias: profile?.manualUndertoneBias
  });

  return {
    productKey,
    displayName,
    manualFamily: profile?.manualFamily,
    manualSubFamily: profile?.manualSubFamily,
    manualToneDepth: profile?.manualToneDepth,
    manualUndertoneBias: profile?.manualUndertoneBias,
    swatchHex: normalized.swatchHex,
    sourceNote: profile?.sourceNote,
    isExactRetailShadeName: profile?.isExactRetailShadeName ?? true
  };
}

export const LIPSTICK_PRODUCTS: LipstickProductSeed[] = [
  lipstickProduct({
    key: "fenty-gloss-bomb-stix-lipstick",
    brandSlug: "fenty-beauty",
    name: "Gloss Bomb Stix High-Shine Gloss Stick",
    slug: "gloss-bomb-stix-high-shine-gloss-stick",
    finish: FinishType.RADIANT,
    coverage: CoverageType.BUILDABLE,
    basePrice: 2600,
    retailer: "Sephora India",
    formulaNotes: "Glossy high-shine balm-stick finish"
  }),
  lipstickProduct({
    key: "maybelline-superstay-vinyl-ink-lipstick",
    brandSlug: "maybelline",
    name: "Superstay Vinyl Ink Liquid Lipstick",
    slug: "superstay-vinyl-ink-liquid-lipstick",
    finish: FinishType.RADIANT,
    basePrice: 899,
    retailer: "Nykaa",
    formulaNotes: "Glossy vinyl longwear liquid lipstick"
  }),
  lipstickProduct({
    key: "kiko-unlimited-stylo-lipstick",
    brandSlug: "kiko-milano",
    name: "New Unlimited Stylo Lipstick",
    slug: "new-unlimited-stylo-lipstick",
    finish: FinishType.SATIN,
    coverage: CoverageType.BUILDABLE,
    basePrice: 1290,
    retailer: "Nykaa"
  }),
  lipstickProduct({
    key: "mac-macximal-matte-mini-lipstick",
    brandSlug: "mac",
    name: "MACximal Matte Mini Lipstick",
    slug: "macximal-matte-mini-lipstick",
    finish: FinishType.MATTE,
    basePrice: 1700,
    retailer: "Nykaa"
  }),
  lipstickProduct({
    key: "charlotte-matte-revolution-lipstick",
    brandSlug: "charlotte-tilbury",
    name: "Matte Revolution",
    slug: "matte-revolution",
    finish: FinishType.MATTE,
    basePrice: 3200,
    retailer: "Nykaa"
  }),
  lipstickProduct({
    key: "nykaa-matte-to-last-no-transfer-lipstick",
    brandSlug: "nykaa",
    name: "Matte to Last No Transfer Long Lasting Lipstick",
    slug: "matte-to-last-no-transfer-long-lasting-lipstick",
    finish: FinishType.MATTE,
    basePrice: 599,
    retailer: "Nykaa"
  }),
  lipstickProduct({
    key: "maybelline-superstay-teddy-tint-lipstick",
    brandSlug: "maybelline",
    name: "Superstay Teddy Tint",
    slug: "superstay-teddy-tint",
    finish: FinishType.SATIN,
    coverage: CoverageType.BUILDABLE,
    basePrice: 849,
    retailer: "Nykaa",
    formulaNotes: "Soft blur tint with plush finish"
  }),
  lipstickProduct({
    key: "nykaa-bridgerton-creamy-matte-lipstick",
    brandSlug: "nykaa",
    name: "Nykaa Cosmetics X Bridgerton Creamy Matte Longwear Lipstick",
    slug: "nykaa-cosmetics-x-bridgerton-creamy-matte-longwear-lipstick",
    finish: FinishType.MATTE,
    coverage: CoverageType.BUILDABLE,
    basePrice: 799,
    retailer: "Nykaa"
  }),
  lipstickProduct({
    key: "kay-fsp-luxe-matte-lipstick",
    brandSlug: "kay-beauty",
    name: "Kay Beauty x Falguni Shane Peacock Luxe Matte Lipstick",
    slug: "kay-beauty-x-falguni-shane-peacock-luxe-matte-lipstick",
    finish: FinishType.MATTE,
    basePrice: 1200,
    retailer: "Nykaa"
  }),
  lipstickProduct({
    key: "kay-hydra-creme-lipstick",
    brandSlug: "kay-beauty",
    name: "Hydra Creme Lipstick",
    slug: "hydra-creme-lipstick",
    finish: FinishType.SATIN,
    coverage: CoverageType.BUILDABLE,
    basePrice: 999,
    retailer: "Nykaa"
  }),
  lipstickProduct({
    key: "kay-matte-liquid-lipstick",
    brandSlug: "kay-beauty",
    name: "Matte Liquid Lipstick",
    slug: "matte-liquid-lipstick",
    finish: FinishType.MATTE,
    basePrice: 1099,
    retailer: "Nykaa"
  }),
  lipstickProduct({
    key: "elf-lip-lacquer",
    brandSlug: "elf-cosmetics",
    name: "Lip Lacquer",
    slug: "lip-lacquer",
    finish: FinishType.RADIANT,
    coverage: CoverageType.BUILDABLE,
    basePrice: 650,
    retailer: "Nykaa"
  }),
  lipstickProduct({
    key: "loreal-color-riche-satin-lipstick",
    brandSlug: "loreal-paris",
    name: "Color Riche Satin Lipstick",
    slug: "color-riche-satin-lipstick",
    finish: FinishType.SATIN,
    coverage: CoverageType.BUILDABLE,
    basePrice: 999,
    retailer: "Nykaa"
  }),
  lipstickProduct({
    key: "loreal-infallible-matte-resistance-lipstick",
    brandSlug: "loreal-paris",
    name: "Infallible Matte Resistance Liquid Lipstick",
    slug: "infallible-matte-resistance-liquid-lipstick",
    finish: FinishType.MATTE,
    basePrice: 1099,
    retailer: "Nykaa"
  })
];

const byKey = Object.fromEntries(
  LIPSTICK_PRODUCTS.map((entry) => [entry.key, entry])
) as Record<string, LipstickProductSeed>;

function forProduct(
  productKey: string,
  entries: Array<
    | string
    | [
        string,
        Pick<
          LipstickShadeSeed,
          | "manualFamily"
          | "manualSubFamily"
          | "manualToneDepth"
          | "manualUndertoneBias"
        >
      ]
  >
): LipstickShadeSeed[] {
  const product = byKey[productKey];
  return entries.map((entry) => {
    if (typeof entry === "string") {
      return lipstickShade(productKey, product.slug, product.finish, entry);
    }
    return lipstickShade(
      productKey,
      product.slug,
      product.finish,
      entry[0],
      entry[1]
    );
  });
}

export const LIPSTICK_SHADES: LipstickShadeSeed[] = [
  ...forProduct("fenty-gloss-bomb-stix-lipstick", [
    "Is It Fu$$y",
    "Riri",
    ["High'Biscus", { manualFamily: "BERRY", manualToneDepth: 6 }],
    ["Hot Chocolit", { manualFamily: "CHOCOLATE_BROWN", manualToneDepth: 8 }],
    ["The Mvp", { manualFamily: "TRUE_RED", manualToneDepth: 7 }],
    "Sp'ice Cold",
    ["Fenty Glow", { manualFamily: "ROSY_NUDE", manualToneDepth: 5 }],
    "Sorta $elfish",
    "Blaz'D Donut",
    "Two'Lip Kiss"
  ]),
  ...forProduct("maybelline-superstay-vinyl-ink-lipstick", [
    "Irresistible",
    "Unrivaled",
    "Witty",
    "Wicked",
    "Lippy",
    "Coy",
    "Peachy",
    "Saucy",
    "Tempting",
    "Rogue",
    "Striking",
    "Sultry",
    "Unafraid",
    "Extra",
    "Awestruck",
    "Peppy",
    "Charmed",
    ["Red Hot", { manualFamily: "TRUE_RED", manualToneDepth: 7 }]
  ]),
  ...forProduct("kiko-unlimited-stylo-lipstick", [
    "04 Vintage Rose",
    "16 Poppy Red",
    "17 Cherry Red",
    ["03 Rosy Nude", { manualFamily: "ROSY_NUDE" }],
    "12 Strawberry Pink",
    "06 Warm Rose",
    ["08 Milky Chocolate", { manualFamily: "CHOCOLATE_BROWN" }],
    "24 Burgundy",
    "07 Taupe Brown",
    "09 Rosy Brown",
    "20 Classic Mauve",
    "11 Rosy Mauve",
    ["15 Classic Red", { manualFamily: "TRUE_RED", manualToneDepth: 7 }],
    "13 Fuchsia",
    "14 Orange Red",
    "05 Light Mauve",
    "02 Cappuccino",
    "23 Violet",
    "21 Intense Magenta"
  ]),
  ...forProduct("mac-macximal-matte-mini-lipstick", [
    "Warm Teddy",
    "D For Danger",
    "Everybody's Heroine",
    "Twig Twist",
    "Diva",
    "Mehr",
    "Forever Curious",
    "Whirl",
    ["Chili", { manualFamily: "BRICK_RED", manualToneDepth: 7 }],
    ["Velvet Teddy", { manualFamily: "BEIGE_NUDE", manualToneDepth: 4 }],
    ["Russian Red", { manualFamily: "BLUE_RED", manualToneDepth: 7 }],
    ["Ruby Woo", { manualFamily: "BLUE_RED", manualToneDepth: 7 }],
    "Cafe Mocha"
  ]),
  ...forProduct("charlotte-matte-revolution-lipstick", [
    ["Pillow Talk Medium", { manualFamily: "ROSY_NUDE", manualToneDepth: 5 }],
    "Mrs Kisses",
    "Wedding Belles",
    "Supermodel",
    "Super Fabulous",
    "Red Carpet Red",
    ["Pillow Talk", { manualFamily: "ROSY_NUDE", manualToneDepth: 4 }],
    ["Walk Of No Shame", { manualFamily: "BERRY", manualToneDepth: 6 }],
    "First Dance",
    "M.I.Kiss",
    "Gracefully Pink"
  ]),
  ...forProduct("nykaa-matte-to-last-no-transfer-lipstick", [
    ["Chai", { manualFamily: "BROWN", manualToneDepth: 6 }],
    ["Madras Kaapi", { manualFamily: "CHOCOLATE_BROWN", manualToneDepth: 7 }],
    "Bombae",
    "Maharani",
    "Boho",
    "Maithili",
    "Jhumki",
    "Kashi",
    "Gul",
    "Mishti",
    "Rukmini",
    "Janhvi",
    "MumTaj",
    "Kudi",
    "Irish Coffee",
    "Mulled Wine",
    "Wicked Wine",
    "Racy Rose",
    "Coffee Mousse",
    "Regal Ruby",
    "Naughty Nude",
    "Spiced Cabernet",
    "Hot Cocoa",
    "Haute Fudge",
    "Bon Bon"
  ]),
  ...forProduct("maybelline-superstay-teddy-tint-lipstick", [
    "Knee High",
    "Cool Grunge",
    "Coquettish",
    "July Forever",
    "Baby Tee",
    "Keep It Cozy",
    "Latte To Go",
    "Pinkie Bestie",
    "Skinny Dip",
    "The A",
    "Buffed Out",
    "Coffee Date",
    "End Game",
    "Faux Freckle",
    "Heart Locket",
    "Mascara Tear",
    "Petal Core",
    "Pinky Promise",
    "Tomato Girl",
    "Velvet Choker",
    "Wild At Heart",
    "Ruby Loafers",
    "Talk Later"
  ]),
  ...forProduct("nykaa-bridgerton-creamy-matte-lipstick", [
    "Sweet Surrender",
    "Queens Pick",
    "Forbidden Love",
    "Full Bloom",
    "Royal Affair",
    "Ballroom Belle",
    "Sultry Scandal",
    "Burning Desire"
  ]),
  ...forProduct("kay-fsp-luxe-matte-lipstick", [
    "Rani Rose",
    "Champagne Brocade",
    "Runway Showstopper",
    "Chikankari Crush",
    "Peach Zardosi",
    "Blush Zari",
    "Peony Taffeta",
    "Ruby Banarasi",
    "Mulberry Cashmere",
    "Celestial Noor",
    "Crimson Silk",
    "Autumn Drape"
  ]),
  ...forProduct("kay-hydra-creme-lipstick", [
    "Panache",
    "Dreamer",
    "Sage",
    "Complicated",
    "Seductive",
    "Savvy",
    "Brave",
    "Whimsy",
    "Determined",
    "Verve",
    "Quirky",
    "Proud",
    "Poised",
    "Grace",
    "Rouge",
    "Tomboy",
    "Serene",
    "Soulful",
    "Demure",
    "Fierce"
  ]),
  ...forProduct("kay-matte-liquid-lipstick", [
    "Embrace",
    "Safe",
    "Soul Mate",
    "Loyal",
    "Panache",
    "Vows",
    "Honour",
    "Treasure",
    "Belong",
    "Humble",
    "Forever",
    "Promise",
    "Friendship",
    "Nurture",
    "Happile Ever After",
    "Togetherness",
    "Love"
  ]),
  ...forProduct("elf-lip-lacquer", [
    "Wild Rose",
    "Whisper Pink",
    ["Clear", { manualFamily: "CLEAR", manualToneDepth: 2 }],
    "Cherry Bomb",
    "Bubbles",
    "Moody",
    "Love Bite"
  ]),
  ...forProduct("loreal-color-riche-satin-lipstick", [
    "601 Worth It",
    "124 S'il Vous Plait",
    "125 Maison Marais",
    "111 Oui",
    "112 Paris Paris",
    "297 Red Passion",
    "540 Nu Unstoppable",
    "570 Worth It Intense",
    "108 Brun Cuivre",
    "630 Beige A Nu",
    "377 Perfect Red"
  ]),
  ...forProduct("loreal-infallible-matte-resistance-lipstick", [
    "635 Worth It Medium",
    "115 Snooze Your Alarm",
    "120 Major Crush",
    "150 Lazy Sunday",
    "230 Shopping Spree",
    "240 Road Tripping",
    "245 French Kiss",
    "420 Le Rouge Paris",
    "500 Wine Not",
    "601 Worth It",
    "630 Rose Heat",
    "105 Breakfast In Bed",
    "645 Crush Alert",
    "665 First Move"
  ])
];
