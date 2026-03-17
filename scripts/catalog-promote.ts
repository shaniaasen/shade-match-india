import { CatalogSourceRetailer, Category } from "@prisma/client";
import { promoteApprovedCatalogRecords } from "@/lib/ingestion/service";

function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx < 0) return undefined;
  return process.argv[idx + 1];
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

function parseCategory(value?: string): Category {
  if (!value) return "FOUNDATION";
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
  const sourceRetailer = parseSource(getArg("--source"));
  const category = parseCategory(getArg("--category"));
  const limit = Number(getArg("--limit") ?? 200);
  const dryRun = process.argv.includes("--dry-run");

  const result = await promoteApprovedCatalogRecords({
    sourceRetailer,
    category,
    limit: Number.isFinite(limit) ? limit : 200,
    dryRun
  });
  console.log(
    JSON.stringify(
      {
        sourceRetailer: sourceRetailer ?? "ALL",
        category,
        dryRun,
        ...result
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
