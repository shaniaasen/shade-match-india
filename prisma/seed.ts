import {
  Category,
  ConcealerUseCase,
  Prisma,
  PrismaClient
} from "@prisma/client";
import {
  BRANDS,
  MANUAL_MATCHES,
  PRODUCTS as BASE_PRODUCTS,
  RETAILERS,
  SHADES as BASE_SHADES
} from "../lib/seed-data/catalog";
import {
  FOUNDATION_PRODUCTS,
  FOUNDATION_SHADES
} from "../lib/seed-data/foundation";
import { normalizeFoundationShade } from "../lib/foundation/normalization";
import {
  CONCEALER_PRODUCTS,
  CONCEALER_SHADES
} from "../lib/seed-data/concealer";
import { normalizeConcealerShade } from "../lib/concealer/normalization";
import { getCuratedComplexionSwatchHex } from "../lib/swatch/complexion-curated";
import { LIPSTICK_PRODUCTS, LIPSTICK_SHADES } from "../lib/seed-data/lipstick";
import { normalizeLipstickShade } from "../lib/lipstick/normalization";

const prisma = new PrismaClient();

function toKeySuffix(displayName: string): string {
  return displayName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function main() {
  await prisma.shadeMatch.deleteMany();
  await prisma.productListing.deleteMany();
  await prisma.shade.deleteMany();
  await prisma.product.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.retailer.deleteMany();

  const baseProductsWithoutOverrides = BASE_PRODUCTS.filter(
    (product) =>
      product.category !== "FOUNDATION" &&
      product.category !== "CONCEALER" &&
      product.category !== "LIPSTICK"
  );
  const products = [
    ...baseProductsWithoutOverrides,
    ...FOUNDATION_PRODUCTS,
    ...CONCEALER_PRODUCTS,
    ...LIPSTICK_PRODUCTS
  ];

  const baseProductKeysWithoutOverrides = new Set(
    baseProductsWithoutOverrides.map((product) => product.key)
  );
  const baseShadesWithoutOverrides = BASE_SHADES.filter((shade) =>
    baseProductKeysWithoutOverrides.has(shade.productKey)
  );

  const normalizedFoundationShades = FOUNDATION_SHADES.map((shade) => {
    const product = FOUNDATION_PRODUCTS.find(
      (entry) => entry.key === shade.productKey
    )!;

    const normalized = normalizeFoundationShade({
      brandSlug: product.brandSlug,
      productSlug: product.slug,
      shadeName: shade.displayName,
      manualDepth: shade.manualDepth,
      manualUndertone: shade.manualUndertone,
      oxidizesSlightly: shade.oxidizesSlightly,
      sourceNote: shade.sourceNote
    });

    return {
      key: `${shade.productKey}:${toKeySuffix(shade.displayName)}`,
      productKey: shade.productKey,
      name: shade.displayName,
      code: normalized.code,
      displayName: shade.displayName,
      normalizedDepth: normalized.depthNumber,
      depthBand: normalized.depthBand,
      undertone: normalized.undertone,
      hexApprox:
        shade.swatchHex ??
        getCuratedComplexionSwatchHex({
          category: "FOUNDATION",
          brandSlug: product.brandSlug,
          productSlug: product.slug,
          shadeName: shade.displayName,
          normalizedDepth: normalized.depthNumber,
          undertone: normalized.undertone
        }),
      oxidizesSlightly: normalized.oxidizesSlightly,
      sourceNote: normalized.sourceNote,
      isExactRetailShadeName: shade.isExactRetailShadeName ?? true,
      shadeMetadata: normalized.metadata
    };
  });

  const normalizedConcealerShades = CONCEALER_SHADES.map((shade) => {
    const product = CONCEALER_PRODUCTS.find(
      (entry) => entry.key === shade.productKey
    )!;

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
      key: `${shade.productKey}:${toKeySuffix(shade.displayName)}`,
      productKey: shade.productKey,
      name: shade.displayName,
      code: normalized.code,
      displayName: shade.displayName,
      normalizedDepth: normalized.depthNumber,
      depthBand: normalized.depthBand,
      undertone: normalized.undertone,
      hexApprox:
        shade.swatchHex ??
        getCuratedComplexionSwatchHex({
          category: "CONCEALER",
          brandSlug: product.brandSlug,
          productSlug: product.slug,
          shadeName: shade.displayName,
          normalizedDepth: normalized.depthNumber,
          undertone: normalized.undertone,
          isCorrectorLike: normalized.isCorrectorLike,
          concealerUseCase: normalized.concealerUseCase
        }),
      concealerUseCase: normalized.concealerUseCase,
      brighteningOffset: normalized.brighteningOffset,
      isCorrectorLike: normalized.isCorrectorLike,
      sourceNote: normalized.sourceNote,
      isExactRetailShadeName: shade.isExactRetailShadeName ?? true,
      shadeMetadata: normalized.metadata
    };
  });

  const normalizedLipstickShades = LIPSTICK_SHADES.map((shade) => {
    const product = LIPSTICK_PRODUCTS.find(
      (entry) => entry.key === shade.productKey
    )!;

    const normalized = normalizeLipstickShade({
      brandSlug: product.brandSlug,
      productSlug: product.slug,
      shadeName: shade.displayName,
      finish: product.finish,
      manualFamily: shade.manualFamily,
      manualSubFamily: shade.manualSubFamily,
      manualToneDepth: shade.manualToneDepth,
      manualUndertoneBias: shade.manualUndertoneBias,
      manualSwatchHex: shade.swatchHex
    });

    return {
      key: `${shade.productKey}:${toKeySuffix(shade.displayName)}`,
      productKey: shade.productKey,
      name: shade.displayName,
      code: normalized.code,
      displayName: shade.displayName,
      normalizedDepth: normalized.toneDepth,
      undertone: normalized.undertone,
      hexApprox: normalized.swatchHex,
      colorFamily: normalized.colorFamily,
      intensity: normalized.intensity,
      sourceNote: shade.sourceNote,
      isExactRetailShadeName: shade.isExactRetailShadeName ?? true,
      shadeMetadata: normalized.metadata
    };
  });

  const shades = [
    ...baseShadesWithoutOverrides,
    ...normalizedFoundationShades,
    ...normalizedConcealerShades,
    ...normalizedLipstickShades
  ];

  const brandMap = new Map<string, string>();
  for (const brand of BRANDS) {
    const created = await prisma.brand.create({
      data: {
        ...brand,
        availableInIndia: true
      }
    });

    brandMap.set(brand.slug, created.id);
  }

  const productMap = new Map<string, string>();
  for (const product of products) {
    const created = await prisma.product.create({
      data: {
        brandId: brandMap.get(product.brandSlug)!,
        name: product.name,
        slug: product.slug,
        category: product.category,
        finish: product.finish,
        coverage: product.coverage,
        skinTypeTags: product.skinTypeTags,
        formulaNotes: product.formulaNotes,
        isActive: true
      }
    });

    productMap.set(product.key, created.id);
  }

  const shadeMap = new Map<string, string>();
  for (const shade of shades) {
    const created = await prisma.shade.create({
      data: {
        productId: productMap.get(shade.productKey)!,
        name: shade.name,
        code: (shade as { code?: string }).code,
        displayName: shade.displayName,
        normalizedDepth: shade.normalizedDepth,
        depthBand: (shade as { depthBand?: any }).depthBand,
        undertone: shade.undertone,
        hexApprox: (shade as { hexApprox?: string }).hexApprox,
        colorFamily: (shade as { colorFamily?: string }).colorFamily,
        intensity: (shade as { intensity?: number }).intensity,
        oxidizesSlightly: (shade as { oxidizesSlightly?: boolean | null })
          .oxidizesSlightly,
        sourceNote: (shade as { sourceNote?: string | null }).sourceNote,
        isExactRetailShadeName: (shade as { isExactRetailShadeName?: boolean })
          .isExactRetailShadeName,
        concealerUseCase: (shade as { concealerUseCase?: ConcealerUseCase })
          .concealerUseCase,
        brighteningOffset: (shade as { brighteningOffset?: number | null })
          .brighteningOffset,
        isCorrectorLike: (shade as { isCorrectorLike?: boolean | null })
          .isCorrectorLike,
        shadeMetadata: (shade as { shadeMetadata?: Record<string, unknown> })
          .shadeMetadata as Prisma.InputJsonValue | undefined,
        notes: (shade as { notes?: string | null }).notes ?? null,
        isDiscontinued: false
      }
    });

    shadeMap.set(shade.key, created.id);
  }

  const retailerMap = new Map<string, string>();
  for (const retailer of RETAILERS) {
    const created = await prisma.retailer.create({ data: retailer });
    retailerMap.set(retailer.name, created.id);
  }

  const now = new Date();

  for (const shade of shades) {
    const product = products.find((entry) => entry.key === shade.productKey)!;
    const discount = product.basePrice >= 2000 ? 0.08 : 0.15;
    const salePrice = Math.max(
      99,
      Math.round(product.basePrice * (1 - discount))
    );

    const isAnchorShade =
      shade.key === "nykaa-skingenius-foundation:true-tan-04";
    const retailerName = isAnchorShade ? "NykaaMan" : product.retailer;
    const productUrl = isAnchorShade
      ? "https://www.nykaaman.com/nykaa-skingenius-sculpting-hydrating-dewy-foundation/p/13007643"
      : RETAILERS.find((retailer) => retailer.name === retailerName)!
          .websiteUrl;

    await prisma.productListing.create({
      data: {
        shadeId: shadeMap.get(shade.key)!,
        retailerId: retailerMap.get(retailerName)!,
        productUrl,
        priceMrp: isAnchorShade ? 649 : product.basePrice,
        priceSale: isAnchorShade ? 389 : salePrice,
        currency: "INR",
        inStock: true,
        lastVerifiedAt: now
      }
    });
  }

  const nonComplexionManualMatches = MANUAL_MATCHES.filter((match) => {
    const sourceShade = shades.find((shade) => shade.key === match.sourceKey);
    if (!sourceShade) return false;

    const sourceProduct = products.find(
      (product) => product.key === sourceShade.productKey
    );

    return (
      sourceProduct?.category !== Category.FOUNDATION &&
      sourceProduct?.category !== Category.CONCEALER
    );
  });

  for (const match of nonComplexionManualMatches) {
    const sourceShadeId = shadeMap.get(match.sourceKey);
    const targetShadeId = shadeMap.get(match.targetKey);

    if (!sourceShadeId || !targetShadeId) {
      continue;
    }

    await prisma.shadeMatch.create({
      data: {
        sourceShadeId,
        targetShadeId,
        confidenceScore: match.confidenceScore,
        confidenceLabel: match.confidenceLabel,
        explanation: match.explanation,
        matchBasis: {
          source: "manual_seed",
          note: "Curated target-brand shade mapping"
        },
        isManualOverride: true
      }
    });
  }

  const foundationShadeCount = normalizedFoundationShades.length;
  const concealerShadeCount = normalizedConcealerShades.length;
  const lipstickShadeCount = normalizedLipstickShades.length;
  console.log(
    `Seeded brands=${BRANDS.length}, products=${products.length}, shades=${shades.length}, foundationShades=${foundationShadeCount}, concealerShades=${concealerShadeCount}, lipstickShades=${lipstickShadeCount}`
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
