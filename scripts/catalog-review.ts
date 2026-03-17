import {
  CatalogReviewStatus,
  CatalogSourceRetailer,
  Category
} from "@prisma/client";
import {
  listCatalogReviewQueue,
  updateCatalogReviewStatus
} from "@/lib/ingestion/service";

function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx < 0) return undefined;
  return process.argv[idx + 1];
}

function parseStatus(value?: string): CatalogReviewStatus | undefined {
  if (!value) return undefined;
  const status = value.toUpperCase();
  if (status === "PENDING") return "PENDING";
  if (status === "APPROVED") return "APPROVED";
  if (status === "REJECTED") return "REJECTED";
  throw new Error("Invalid status. Use PENDING, APPROVED, or REJECTED.");
}

function parseSource(value?: string): CatalogSourceRetailer | undefined {
  if (!value) return undefined;
  const source = value.toUpperCase();
  if (source === "NYKAA") return "NYKAA";
  if (source === "TIRA") return "TIRA";
  if (source === "SEPHORA" || source === "SEPHORA_INDIA") {
    return "SEPHORA_INDIA";
  }
  throw new Error("Invalid source. Use NYKAA, TIRA, or SEPHORA_INDIA.");
}

function parseCategory(value?: string): Category | undefined {
  if (!value) return undefined;
  const normalized = value.toUpperCase();
  if (normalized === "FOUNDATION") return "FOUNDATION";
  if (normalized === "CONCEALER") return "CONCEALER";
  if (normalized === "LIPSTICK") return "LIPSTICK";
  if (normalized === "LIP_LINER") return "LIP_LINER";
  if (normalized === "BLUSH") return "BLUSH";
  if (normalized === "BLUSH_POWDER") return "BLUSH_POWDER";
  if (normalized === "BLUSH_CREAM") return "BLUSH_CREAM";
  if (normalized === "COLOUR_CORRECTOR") return "COLOUR_CORRECTOR";
  if (normalized === "COMPACT") return "COMPACT";
  throw new Error(
    "Invalid category. Use FOUNDATION, CONCEALER, LIPSTICK, LIP_LINER, BLUSH, BLUSH_POWDER, BLUSH_CREAM, COLOUR_CORRECTOR, or COMPACT."
  );
}

async function main() {
  const approveIdsRaw = getArg("--approve");
  const rejectIdsRaw = getArg("--reject");
  const reviewNote = getArg("--note");

  if (approveIdsRaw || rejectIdsRaw) {
    const ids = (approveIdsRaw ?? rejectIdsRaw ?? "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
    if (ids.length === 0) {
      throw new Error("No ids provided for review status update.");
    }
    const status = approveIdsRaw ? "APPROVED" : "REJECTED";
    const result = await updateCatalogReviewStatus({
      ids,
      status,
      reviewNotes: reviewNote
    });
    console.log(JSON.stringify({ updated: result.count, status }, null, 2));
    return;
  }

  const status = parseStatus(getArg("--status"));
  const sourceRetailer = parseSource(getArg("--source"));
  const category = parseCategory(getArg("--category"));
  const limit = Number(getArg("--limit") ?? 100);
  const queue = await listCatalogReviewQueue({
    status,
    sourceRetailer,
    category,
    limit: Number.isFinite(limit) ? limit : 100
  });

  console.log(
    JSON.stringify(
      queue.map((item) => ({
        id: item.id,
        status: item.reviewStatus,
        sourceRetailer: item.rawRecord.sourceRetailer,
        sourceUrl: item.rawRecord.sourceUrl,
        raw: {
          brand: item.rawRecord.rawBrandName,
          product: item.rawRecord.rawProductName,
          category: item.rawRecord.rawCategory,
          shade: item.rawRecord.rawShadeName
        },
        normalized: {
          brand: item.normalizedBrandName,
          product: item.normalizedProductName,
          category: item.normalizedCategory,
          shade: item.normalizedShadeName,
          duplicateProductKey: item.duplicateProductKey,
          duplicateShadeKey: item.duplicateShadeKey,
          confidence: item.sourceConfidence,
          winnerSourceRetailer: item.winnerSourceRetailer,
          usedPrimarySource: item.usedPrimarySource,
          conflictNote: item.conflictNote,
          promotedAt: item.promotedAt,
          promotionDecision: item.promotionDecision
        },
        curated: {
          productId: item.curatedProductId,
          shadeId: item.curatedShadeId
        }
      })),
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
