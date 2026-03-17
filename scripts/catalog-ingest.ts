import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { CatalogSourceRetailer, Category } from "@prisma/client";
import { ADAPTERS } from "@/lib/ingestion/adapters";
import { normalizeRawCatalogRecord } from "@/lib/ingestion/normalize";
import { ingestCatalogRecords } from "@/lib/ingestion/service";

function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx < 0) return undefined;
  return process.argv[idx + 1];
}

function parseSource(value?: string): CatalogSourceRetailer {
  const source = (value ?? "").toUpperCase();
  if (source === "NYKAA") return "NYKAA";
  if (source === "TIRA") return "TIRA";
  if (source === "SEPHORA_INDIA" || source === "SEPHORA") {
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
  const source = parseSource(getArg("--source"));
  const category = parseCategory(getArg("--category"));
  const inputPath = getArg("--input");
  const sourceUrl = getArg("--url");

  if (!inputPath) {
    throw new Error(
      "Snapshot input is required. Example: pnpm catalog:ingest --source NYKAA --input data/ingestion/nykaa.json"
    );
  }

  const adapter = ADAPTERS[source];
  const rawText = readFileSync(resolve(process.cwd(), inputPath), "utf-8");
  const payload = JSON.parse(rawText) as unknown;
  const parsedRecords = adapter.parseSnapshot(payload, sourceUrl);
  const records = category
    ? parsedRecords.filter(
        (record) =>
          normalizeRawCatalogRecord(record).normalizedCategory === category
      )
    : parsedRecords;
  const result = await ingestCatalogRecords({
    sourceRetailer: source,
    records
  });

  console.log(
    JSON.stringify(
      {
        source,
        category: category ?? "ALL",
        inputPath,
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
