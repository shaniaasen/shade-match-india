import { ConfidenceLabel, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { rankAlternatives } from "@/lib/recommendation-engine";
import { RecommendationInput, ShadeWithProduct } from "@/types/domain";

const shadeInclude = {
  product: {
    include: {
      brand: true
    }
  },
  listings: {
    include: {
      retailer: true
    },
    where: {
      inStock: true
    },
    orderBy: {
      priceSale: "asc" as const
    }
  }
};

type ShadeWithRelations = Prisma.ShadeGetPayload<{
  include: typeof shadeInclude;
}>;

function toShadeWithProduct(rawShade: ShadeWithRelations): ShadeWithProduct {
  return {
    id: rawShade.id,
    name: rawShade.name,
    displayName: rawShade.displayName,
    normalizedDepth: rawShade.normalizedDepth,
    depthBand: rawShade.depthBand,
    undertone: rawShade.undertone,
    hexApprox: rawShade.hexApprox,
    colorFamily: rawShade.colorFamily,
    intensity: rawShade.intensity,
    oxidizesSlightly: rawShade.oxidizesSlightly,
    sourceNote: rawShade.sourceNote,
    isExactRetailShadeName: rawShade.isExactRetailShadeName,
    concealerUseCase: rawShade.concealerUseCase,
    brighteningOffset: rawShade.brighteningOffset,
    isCorrectorLike: rawShade.isCorrectorLike,
    shadeMetadata:
      (rawShade.shadeMetadata as Record<string, string | number | boolean>) ??
      null,
    notes: rawShade.notes,
    isDiscontinued: rawShade.isDiscontinued,
    product: {
      id: rawShade.product.id,
      name: rawShade.product.name,
      slug: rawShade.product.slug,
      category: rawShade.product.category,
      finish: rawShade.product.finish,
      coverage: rawShade.product.coverage,
      skinTypeTags: rawShade.product.skinTypeTags,
      formulaNotes: rawShade.product.formulaNotes,
      brand: {
        id: rawShade.product.brand.id,
        name: rawShade.product.brand.name,
        slug: rawShade.product.brand.slug,
        availableInIndia: rawShade.product.brand.availableInIndia
      }
    },
    listings: rawShade.listings.map((listing) => ({
      retailerName: listing.retailer.name,
      retailerUrl: listing.retailer.websiteUrl,
      productUrl: listing.productUrl,
      priceMrp: Number(listing.priceMrp),
      priceSale: listing.priceSale === null ? null : Number(listing.priceSale),
      currency: listing.currency,
      inStock: listing.inStock,
      lastVerifiedAt: listing.lastVerifiedAt.toISOString()
    }))
  };
}

function confidenceLabelFromPrisma(label: ConfidenceLabel): string {
  switch (label) {
    case "EXCELLENT_MATCH":
      return "Excellent Match";
    case "STRONG_MATCH":
      return "Strong Match";
    case "CLOSE_MATCH":
      return "Close Match";
    default:
      return "Usable Alternative";
  }
}

export async function getRecommendations(input: RecommendationInput) {
  const source = await prisma.shade.findFirst({
    where: {
      id: input.shadeId,
      product: {
        id: input.productId,
        brandId: input.brandId,
        category: input.category,
        isActive: true
      }
    },
    include: shadeInclude
  });

  if (!source) {
    throw new Error("Selected shade not found");
  }

  const sourceShade = toShadeWithProduct(source);

  const manualMatches = await prisma.shadeMatch.findMany({
    where: {
      sourceShadeId: source.id
    },
    include: {
      targetShade: {
        include: shadeInclude
      }
    },
    orderBy: {
      confidenceScore: "desc"
    }
  });

  const manualTargetIds = new Set(
    manualMatches.map((match) => match.targetShadeId)
  );

  const eligibleTargetProducts = await prisma.product.findMany({
    where: {
      category: input.category,
      isActive: true,
      brand: {
        availableInIndia: true,
        id: {
          not: input.brandId
        }
      }
    },
    select: {
      id: true
    }
  });

  const candidates = await prisma.shade.findMany({
    where: {
      productId: {
        in: eligibleTargetProducts.map((product) => product.id)
      },
      isDiscontinued: false,
      id: {
        notIn: [...manualTargetIds, source.id]
      }
    },
    include: shadeInclude
  });

  const ranked = rankAlternatives(
    sourceShade,
    candidates.map((candidate) => toShadeWithProduct(candidate))
  );

  const manual = manualMatches
    .map((match) => {
      const target = toShadeWithProduct(match.targetShade);
      return {
        targetShadeId: target.id,
        targetProductId: target.product.id,
        brand: target.product.brand.name,
        product: target.product.name,
        targetShadeDisplayName: target.displayName,
        category: target.product.category,
        confidenceScore: match.confidenceScore,
        confidenceLabel: match.confidenceLabel,
        explanation: match.explanation,
        finish: target.product.finish,
        coverage: target.product.coverage,
        skinTypeTags: target.product.skinTypeTags,
        undertone: target.undertone,
        colorFamily: target.colorFamily,
        depthBand: target.depthBand,
        swatchHex: target.hexApprox,
        normalizedDepth: target.normalizedDepth,
        concealerUseCase: target.concealerUseCase,
        noteTag: match.isManualOverride ? "Expert override" : "Curated",
        listing: target.listings[0] ?? null,
        matchBasis: (match.matchBasis as Record<string, number>) ?? {}
      };
    })
    .slice(0, 3);

  const maxResults = 8;
  const oneShadePerProductCategories = new Set(["FOUNDATION", "CONCEALER"]);

  const merged = [...manual, ...ranked]
    .sort((a, b) => b.confidenceScore - a.confidenceScore)
    .filter((item, index, all) => {
      if (!oneShadePerProductCategories.has(input.category)) return true;
      return (
        all.findIndex(
          (candidate) => candidate.targetProductId === item.targetProductId
        ) === index
      );
    })
    .slice(0, maxResults)
    .map((item) => ({
      ...item,
      confidenceLabelText: confidenceLabelFromPrisma(
        item.confidenceLabel as ConfidenceLabel
      )
    }));

  return {
    selectedShade: {
      id: sourceShade.id,
      brand: sourceShade.product.brand.name,
      product: sourceShade.product.name,
      productId: sourceShade.product.id,
      shadeName: sourceShade.displayName,
      category: sourceShade.product.category,
      undertone: sourceShade.undertone,
      colorFamily: sourceShade.colorFamily,
      depthBand: sourceShade.depthBand,
      swatchHex: sourceShade.hexApprox,
      normalizedDepth: sourceShade.normalizedDepth,
      concealerUseCase: sourceShade.concealerUseCase,
      finish: sourceShade.product.finish,
      coverage: sourceShade.product.coverage,
      skinTypeTags: sourceShade.product.skinTypeTags,
      listing: sourceShade.listings[0] ?? null
    },
    alternatives: merged,
    meta: {
      total: merged.length,
      generatedAt: new Date().toISOString(),
      method: manual.length > 0 ? "manual+rule-based" : "rule-based"
    }
  };
}
