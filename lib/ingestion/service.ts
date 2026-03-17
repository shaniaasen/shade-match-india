import {
  CatalogReviewStatus,
  CatalogSourceRetailer,
  Category,
  CoverageType,
  FinishType,
  Prisma
} from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { selectMergeWinner } from "@/lib/ingestion/merge";
import { normalizeRawCatalogRecord } from "@/lib/ingestion/normalize";
import { getBlushSwatchHex } from "@/lib/swatch/blush";
import {
  CatalogIngestResult,
  PromotionResult,
  RawCatalogInputRecord
} from "@/lib/ingestion/types";

function decimalOrNull(value?: number | null): Prisma.Decimal | null {
  if (typeof value !== "number" || Number.isNaN(value)) return null;
  return new Prisma.Decimal(value.toFixed(2));
}

function stringOrNull(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function safeCategory(category: Category | null): Category {
  return category ?? "FOUNDATION";
}

function safeFinish(finish: FinishType | null): FinishType {
  return finish ?? "NATURAL";
}

function safeCoverage(coverage: CoverageType | null): CoverageType {
  return coverage ?? "MEDIUM";
}

function retailerNameFromSource(source: CatalogSourceRetailer): string {
  if (source === "NYKAA") return "Nykaa";
  if (source === "TIRA") return "Tira";
  return "Sephora India";
}

function canonicalProductKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "");
}

async function upsertCanonicalProduct(input: {
  brandId: string;
  normalizedProductSlug: string;
  normalizedProductName: string;
  normalizedCategory: Category;
  finish: FinishType | null;
  coverage: CoverageType | null;
}) {
  const existingBySlug = await prisma.product.findUnique({
    where: {
      brandId_slug: {
        brandId: input.brandId,
        slug: input.normalizedProductSlug
      }
    },
    select: { id: true, name: true }
  });

  if (existingBySlug) {
    return prisma.product.update({
      where: { id: existingBySlug.id },
      data: {
        name: input.normalizedProductName,
        category: input.normalizedCategory,
        finish: safeFinish(input.finish),
        coverage: safeCoverage(input.coverage),
        isActive: true
      }
    });
  }

  const existingByName = await prisma.product.findFirst({
    where: {
      brandId: input.brandId,
      category: input.normalizedCategory,
      name: {
        equals: input.normalizedProductName,
        mode: "insensitive"
      }
    },
    select: { id: true }
  });

  if (existingByName) {
    return prisma.product.update({
      where: { id: existingByName.id },
      data: {
        name: input.normalizedProductName,
        finish: safeFinish(input.finish),
        coverage: safeCoverage(input.coverage),
        isActive: true
      }
    });
  }

  const candidates = await prisma.product.findMany({
    where: {
      brandId: input.brandId,
      category: input.normalizedCategory
    },
    select: { id: true, name: true }
  });

  const canonicalMatch = candidates.find(
    (candidate) =>
      canonicalProductKey(candidate.name) ===
      canonicalProductKey(input.normalizedProductName)
  );

  if (canonicalMatch) {
    return prisma.product.update({
      where: { id: canonicalMatch.id },
      data: {
        name: input.normalizedProductName,
        finish: safeFinish(input.finish),
        coverage: safeCoverage(input.coverage),
        isActive: true
      }
    });
  }

  return prisma.product.create({
    data: {
      brandId: input.brandId,
      name: input.normalizedProductName,
      slug: input.normalizedProductSlug,
      category: input.normalizedCategory,
      finish: safeFinish(input.finish),
      coverage: safeCoverage(input.coverage),
      skinTypeTags: ["NORMAL"],
      isActive: true
    }
  });
}

export async function ingestCatalogRecords(input: {
  sourceRetailer: CatalogSourceRetailer;
  records: RawCatalogInputRecord[];
  ingestRunId?: string;
}): Promise<CatalogIngestResult> {
  const ingestRunId =
    input.ingestRunId ?? `ingest-${input.sourceRetailer}-${Date.now()}`;
  let normalizedCount = 0;

  for (const record of input.records) {
    const raw = await prisma.catalogRawRecord.create({
      data: {
        sourceRetailer: input.sourceRetailer,
        sourceUrl: record.sourceUrl,
        rawBrandName: stringOrNull(record.rawBrandName),
        rawProductName: stringOrNull(record.rawProductName),
        rawCategory: stringOrNull(record.rawCategory),
        rawShadeName: stringOrNull(record.rawShadeName),
        price: decimalOrNull(record.price),
        currency: stringOrNull(record.currency) ?? "INR",
        imageUrl: stringOrNull(record.imageUrl),
        description: stringOrNull(record.description),
        scrapedAt:
          record.scrapedAt instanceof Date
            ? record.scrapedAt
            : record.scrapedAt
              ? new Date(record.scrapedAt)
              : new Date(),
        ingestRunId,
        rawPayload: (record.rawPayload ??
          (record as unknown as Prisma.InputJsonValue)) as Prisma.InputJsonValue
      }
    });

    const normalized = normalizeRawCatalogRecord(record);
    await prisma.catalogNormalizedRecord.create({
      data: {
        rawRecordId: raw.id,
        ...normalized
      }
    });
    normalizedCount += 1;
  }

  return {
    ingestRunId,
    sourceRetailer: input.sourceRetailer,
    rawCount: input.records.length,
    normalizedCount
  };
}

export async function listCatalogReviewQueue(options?: {
  status?: CatalogReviewStatus;
  sourceRetailer?: CatalogSourceRetailer;
  category?: Category;
  limit?: number;
}) {
  return prisma.catalogNormalizedRecord.findMany({
    where: {
      reviewStatus: options?.status,
      normalizedCategory: options?.category,
      rawRecord: {
        sourceRetailer: options?.sourceRetailer
      }
    },
    include: {
      rawRecord: {
        select: {
          sourceRetailer: true,
          sourceUrl: true,
          rawBrandName: true,
          rawProductName: true,
          rawCategory: true,
          rawShadeName: true,
          price: true,
          currency: true,
          imageUrl: true,
          scrapedAt: true
        }
      }
    },
    orderBy: [{ duplicateProductKey: "asc" }, { duplicateShadeKey: "asc" }],
    take: options?.limit ?? 200
  });
}

export async function updateCatalogReviewStatus(input: {
  ids: string[];
  status: CatalogReviewStatus;
  reviewNotes?: string;
}) {
  return prisma.catalogNormalizedRecord.updateMany({
    where: {
      id: {
        in: input.ids
      }
    },
    data: {
      reviewStatus: input.status,
      reviewNotes: input.reviewNotes ?? null
    }
  });
}

export async function promoteApprovedCatalogRecords(options?: {
  sourceRetailer?: CatalogSourceRetailer;
  category?: Category;
  limit?: number;
  dryRun?: boolean;
}): Promise<PromotionResult> {
  const category = options?.category ?? "FOUNDATION";
  const candidates = await prisma.catalogNormalizedRecord.findMany({
    where: {
      reviewStatus: "APPROVED",
      normalizedCategory: category,
      rawRecord: {
        sourceRetailer: options?.sourceRetailer
      }
    },
    include: {
      rawRecord: true
    },
    take: options?.limit ?? 500,
    orderBy: [{ duplicateProductKey: "asc" }, { duplicateShadeKey: "asc" }]
  });

  let promoted = 0;
  let skipped = 0;
  const wins: PromotionResult["wins"] = [];

  const byDuplicateShadeKey = new Map<string, typeof candidates>();
  for (const candidate of candidates) {
    const list = byDuplicateShadeKey.get(candidate.duplicateShadeKey) ?? [];
    list.push(candidate);
    byDuplicateShadeKey.set(candidate.duplicateShadeKey, list);
  }

  for (const [, group] of byDuplicateShadeKey) {
    const winnerDecision = selectMergeWinner(
      group[0].normalizedBrandSlug,
      group.map((candidate) => ({
        id: candidate.id,
        brandSlug: candidate.normalizedBrandSlug,
        duplicateShadeKey: candidate.duplicateShadeKey,
        sourceRetailer: candidate.rawRecord.sourceRetailer,
        sourceConfidence: candidate.sourceConfidence,
        scrapedAt: candidate.rawRecord.scrapedAt,
        hasSourceUrl: Boolean(candidate.rawRecord.sourceUrl),
        hasProductName: Boolean(candidate.rawRecord.rawProductName),
        hasShadeName: Boolean(candidate.rawRecord.rawShadeName),
        hasCategory: Boolean(candidate.normalizedCategory),
        hasPrice: candidate.rawRecord.price !== null,
        hasImage: Boolean(candidate.rawRecord.imageUrl)
      })),
      group[0].normalizedCategory
    );

    const winner = group.find(
      (candidate) => candidate.id === winnerDecision.winner.id
    )!;
    const losers = group.filter((candidate) => candidate.id !== winner.id);

    for (const loser of losers) {
      if (!options?.dryRun) {
        await prisma.catalogNormalizedRecord.update({
          where: { id: loser.id },
          data: {
            winnerSourceRetailer: winner.rawRecord.sourceRetailer,
            usedPrimarySource: false,
            conflictNote: `Duplicate resolved in favor of ${winner.rawRecord.sourceRetailer}`,
            promotionDecision: "SKIPPED_DUPLICATE"
          }
        });
      }
      skipped += 1;
    }

    if (!winner.normalizedCategory) {
      skipped += 1;
      if (!options?.dryRun) {
        await prisma.catalogNormalizedRecord.update({
          where: { id: winner.id },
          data: {
            winnerSourceRetailer: winner.rawRecord.sourceRetailer,
            usedPrimarySource: winnerDecision.usedPrimarySource,
            conflictNote: winnerDecision.reason,
            promotionDecision: "SKIPPED_INVALID"
          }
        });
      }
      continue;
    }

    if (options?.dryRun) {
      promoted += 1;
      wins.push({
        normalizedRecordId: winner.id,
        duplicateShadeKey: winner.duplicateShadeKey,
        brandSlug: winner.normalizedBrandSlug,
        sourceRetailer: winner.rawRecord.sourceRetailer,
        usedPrimarySource: winnerDecision.usedPrimarySource,
        reason: winnerDecision.reason
      });
      continue;
    }

    const brand = await prisma.brand.upsert({
      where: { slug: winner.normalizedBrandSlug },
      update: {
        name: winner.normalizedBrandName
      },
      create: {
        slug: winner.normalizedBrandSlug,
        name: winner.normalizedBrandName,
        availableInIndia: true
      }
    });

    const product = await upsertCanonicalProduct({
      brandId: brand.id,
      normalizedProductSlug: winner.normalizedProductSlug,
      normalizedProductName: winner.normalizedProductName,
      normalizedCategory: safeCategory(winner.normalizedCategory),
      finish: winner.finish,
      coverage: winner.coverage
    });

    const shade = await prisma.shade.upsert({
      where: {
        productId_name: {
          productId: product.id,
          name: winner.normalizedShadeName
        }
      },
      update: {
        displayName: winner.normalizedShadeName,
        code: winner.normalizedShadeCode,
        undertone: winner.inferredUndertone ?? "NEUTRAL",
        normalizedDepth: winner.inferredDepthNumber ?? 6,
        depthBand: winner.inferredDepthBand,
        concealerUseCase:
          winner.normalizedCategory === "CONCEALER"
            ? (winner.inferredConcealerUseCase ?? "SKIN_MATCH")
            : null,
        brighteningOffset:
          winner.normalizedCategory === "CONCEALER"
            ? winner.inferredBrighteningOffset
            : null,
        isCorrectorLike:
          winner.normalizedCategory === "CONCEALER"
            ? (winner.inferredIsCorrectorLike ?? false)
            : false,
        colorFamily:
          winner.normalizedCategory === "LIPSTICK"
            ? (winner.inferredLipstickColorFamily ?? "NUDE")
            : winner.normalizedCategory === "BLUSH"
              ? winner.inferredBlushColorFamily
              : null,
        intensity:
          winner.normalizedCategory === "LIPSTICK"
            ? winner.inferredLipstickToneDepth
            : winner.normalizedCategory === "BLUSH"
              ? winner.inferredBlushIntensity
              : null,
        hexApprox:
          winner.normalizedCategory === "BLUSH"
            ? getBlushSwatchHex({
                shadeName: winner.normalizedShadeName,
                colorFamily: winner.inferredBlushColorFamily,
                intensity: winner.inferredBlushIntensity,
                rawPayload: winner.rawRecord.rawPayload
              })
            : undefined,
        shadeMetadata:
          winner.normalizedCategory === "BLUSH"
            ? ({
                domain: "blush",
                format: winner.inferredBlushFormat,
                colorFamily: winner.inferredBlushColorFamily,
                intensity: winner.inferredBlushIntensity,
                undertoneBias: winner.inferredBlushUndertoneBias
              } as Prisma.InputJsonValue)
            : undefined
      },
      create: {
        productId: product.id,
        name: winner.normalizedShadeName,
        displayName: winner.normalizedShadeName,
        code: winner.normalizedShadeCode,
        undertone: winner.inferredUndertone ?? "NEUTRAL",
        normalizedDepth: winner.inferredDepthNumber ?? 6,
        depthBand: winner.inferredDepthBand,
        concealerUseCase:
          winner.normalizedCategory === "CONCEALER"
            ? (winner.inferredConcealerUseCase ?? "SKIN_MATCH")
            : null,
        brighteningOffset:
          winner.normalizedCategory === "CONCEALER"
            ? winner.inferredBrighteningOffset
            : null,
        isCorrectorLike:
          winner.normalizedCategory === "CONCEALER"
            ? (winner.inferredIsCorrectorLike ?? false)
            : false,
        colorFamily:
          winner.normalizedCategory === "LIPSTICK"
            ? (winner.inferredLipstickColorFamily ?? "NUDE")
            : winner.normalizedCategory === "BLUSH"
              ? winner.inferredBlushColorFamily
              : null,
        intensity:
          winner.normalizedCategory === "LIPSTICK"
            ? winner.inferredLipstickToneDepth
            : winner.normalizedCategory === "BLUSH"
              ? winner.inferredBlushIntensity
              : null,
        hexApprox:
          winner.normalizedCategory === "BLUSH"
            ? getBlushSwatchHex({
                shadeName: winner.normalizedShadeName,
                colorFamily: winner.inferredBlushColorFamily,
                intensity: winner.inferredBlushIntensity,
                rawPayload: winner.rawRecord.rawPayload
              })
            : null,
        shadeMetadata:
          winner.normalizedCategory === "BLUSH"
            ? ({
                domain: "blush",
                format: winner.inferredBlushFormat,
                colorFamily: winner.inferredBlushColorFamily,
                intensity: winner.inferredBlushIntensity,
                undertoneBias: winner.inferredBlushUndertoneBias
              } as Prisma.InputJsonValue)
            : undefined
      }
    });

    await prisma.catalogNormalizedRecord.update({
      where: { id: winner.id },
      data: {
        curatedProductId: product.id,
        curatedShadeId: shade.id,
        winnerSourceRetailer: winner.rawRecord.sourceRetailer,
        usedPrimarySource: winnerDecision.usedPrimarySource,
        conflictNote: winnerDecision.reason,
        promotedAt: new Date(),
        promotionDecision: winnerDecision.usedPrimarySource
          ? "PROMOTED_PRIMARY"
          : "PROMOTED_FALLBACK"
      }
    });

    const retailer = await prisma.retailer.findFirstOrThrow({
      where: {
        name: retailerNameFromSource(winner.rawRecord.sourceRetailer)
      },
      select: { id: true }
    });

    await prisma.productListing.upsert({
      where: {
        shadeId_retailerId: {
          shadeId: shade.id,
          retailerId: retailer.id
        }
      },
      update: {
        productUrl: winner.rawRecord.sourceUrl,
        priceSale: winner.rawRecord.price,
        priceMrp: winner.rawRecord.price ?? new Prisma.Decimal("0"),
        currency: winner.rawRecord.currency ?? "INR",
        inStock: true,
        lastVerifiedAt: winner.rawRecord.scrapedAt
      },
      create: {
        shadeId: shade.id,
        retailerId: retailer.id,
        productUrl: winner.rawRecord.sourceUrl,
        priceSale: winner.rawRecord.price,
        priceMrp: winner.rawRecord.price ?? new Prisma.Decimal("0"),
        currency: winner.rawRecord.currency ?? "INR",
        inStock: true,
        lastVerifiedAt: winner.rawRecord.scrapedAt
      }
    });

    promoted += 1;
    wins.push({
      normalizedRecordId: winner.id,
      duplicateShadeKey: winner.duplicateShadeKey,
      brandSlug: winner.normalizedBrandSlug,
      sourceRetailer: winner.rawRecord.sourceRetailer,
      usedPrimarySource: winnerDecision.usedPrimarySource,
      reason: winnerDecision.reason
    });
  }

  return {
    processed: candidates.length,
    promoted,
    skipped,
    wins
  };
}
