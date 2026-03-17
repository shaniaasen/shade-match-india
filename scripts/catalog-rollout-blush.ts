import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Category } from "@prisma/client";
import { ADAPTERS } from "@/lib/ingestion/adapters";
import {
  ingestCatalogRecords,
  promoteApprovedCatalogRecords,
  updateCatalogReviewStatus
} from "@/lib/ingestion/service";
import { prisma } from "@/lib/db/prisma";

const BLUSH_BRAND_SOURCE_MAP = [
  { brandSlug: "nykaa", source: "NYKAA" },
  { brandSlug: "mac", source: "NYKAA" },
  { brandSlug: "elf-cosmetics", source: "NYKAA" },
  { brandSlug: "kay-beauty", source: "NYKAA" },
  { brandSlug: "charlotte-tilbury", source: "NYKAA" },
  { brandSlug: "dior", source: "NYKAA" },
  { brandSlug: "huda-beauty", source: "NYKAA" },
  { brandSlug: "mars", source: "NYKAA" },
  { brandSlug: "maybelline", source: "NYKAA" },
  { brandSlug: "nars", source: "NYKAA" },
  { brandSlug: "renee", source: "NYKAA" },
  { brandSlug: "kiko-milano", source: "TIRA" },
  { brandSlug: "kiro", source: "TIRA" },
  { brandSlug: "fenty-beauty", source: "TIRA" },
  { brandSlug: "sugar", source: "TIRA" },
  { brandSlug: "rare-beauty", source: "SEPHORA_INDIA" }
] as const;

function parseFixture(path: string): unknown {
  return JSON.parse(readFileSync(resolve(process.cwd(), path), "utf-8"));
}

async function ingestFixture(
  source: "NYKAA" | "TIRA" | "SEPHORA_INDIA",
  path: string
) {
  const payload = parseFixture(path);
  const records = ADAPTERS[source].parseSnapshot(payload);
  const result = await ingestCatalogRecords({
    sourceRetailer: source,
    records
  });
  return result.ingestRunId;
}

async function buildBlushCoverageReport(ingestRunIds: string[]) {
  const report = [] as Array<{
    brandSlug: string;
    preferredSource: string;
    rawProductPageCount: number;
    rawShadeRowCount: number;
    normalizedProductCount: number;
    normalizedShadeCount: number;
    curatedProductCount: number;
    curatedShadeCount: number;
    failureReason: string | null;
  }>;

  for (const row of BLUSH_BRAND_SOURCE_MAP) {
    const normalizedRows = await prisma.catalogNormalizedRecord.findMany({
      where: {
        normalizedCategory: "BLUSH",
        normalizedBrandSlug: row.brandSlug,
        rawRecord: {
          ingestRunId: { in: ingestRunIds }
        }
      },
      select: {
        id: true,
        normalizedProductSlug: true,
        curatedProductId: true,
        curatedShadeId: true
      }
    });

    const rawRows = await prisma.catalogRawRecord.findMany({
      where: {
        ingestRunId: { in: ingestRunIds },
        normalizedRecords: {
          some: {
            normalizedCategory: "BLUSH",
            normalizedBrandSlug: row.brandSlug
          }
        }
      },
      select: { rawProductName: true, sourceUrl: true, rawShadeName: true }
    });

    const curatedProducts = await prisma.product.findMany({
      where: {
        category: "BLUSH",
        brand: { slug: row.brandSlug }
      },
      select: { id: true }
    });

    const curatedShades =
      curatedProducts.length > 0
        ? await prisma.shade.count({
            where: {
              productId: { in: curatedProducts.map((product) => product.id) }
            }
          })
        : 0;

    const rawProductPageCount = new Set(
      rawRows.map((entry) => entry.sourceUrl).filter(Boolean)
    ).size;
    const rawShadeRowCount = rawRows.filter(
      (entry) => entry.rawShadeName
    ).length;
    const normalizedProductCount = new Set(
      normalizedRows.map((entry) => entry.normalizedProductSlug)
    ).size;
    const normalizedShadeCount = normalizedRows.length;

    const failureReason =
      normalizedRows.length === 0
        ? "No blush rows normalized from fixture/source"
        : rawProductPageCount <= 1
          ? "Only one source product page discovered for brand"
          : curatedProducts.length === 0
            ? "Normalized rows present but not promoted"
            : curatedShades === 0
              ? "Curated products present but no shades"
              : curatedShades <= 3
                ? "Shade roster is shallow; parser/source likely incomplete"
                : null;

    report.push({
      brandSlug: row.brandSlug,
      preferredSource: row.source,
      rawProductPageCount,
      rawShadeRowCount,
      normalizedProductCount,
      normalizedShadeCount,
      curatedProductCount: curatedProducts.length,
      curatedShadeCount: curatedShades,
      failureReason
    });
  }

  return report;
}

async function main() {
  const nykaaRunId = await ingestFixture(
    "NYKAA",
    "data/ingestion/blush/nykaa-snapshot.json"
  );
  const tiraRunId = await ingestFixture(
    "TIRA",
    "data/ingestion/blush/tira-snapshot.json"
  );
  const sephoraRunId = await ingestFixture(
    "SEPHORA_INDIA",
    "data/ingestion/blush/sephora-snapshot.json"
  );

  const ingestRunIds = [nykaaRunId, tiraRunId, sephoraRunId];

  const toApprove = await prisma.catalogNormalizedRecord.findMany({
    where: {
      normalizedCategory: "BLUSH",
      rawRecord: {
        ingestRunId: {
          in: ingestRunIds
        }
      }
    },
    select: { id: true }
  });

  await updateCatalogReviewStatus({
    ids: toApprove.map((item) => item.id),
    status: "APPROVED",
    reviewNotes: "blush rollout fixture promotion"
  });

  const promotion = await promoteApprovedCatalogRecords({
    category: "BLUSH" as Category,
    limit: 2000
  });

  const report = await buildBlushCoverageReport(ingestRunIds);

  console.log(
    JSON.stringify(
      {
        ingestRunIds,
        approvedCount: toApprove.length,
        promotion,
        report
      },
      null,
      2
    )
  );

  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
