import { CatalogSourceRetailer } from "@prisma/client";
import { parseNykaaSnapshot } from "@/lib/ingestion/adapters/nykaa";
import { parseTiraSnapshot } from "@/lib/ingestion/adapters/tira";
import { parseSephoraSnapshot } from "@/lib/ingestion/adapters/sephora";
import { RawCatalogInputRecord } from "@/lib/ingestion/types";

export type CatalogAdapter = {
  source: CatalogSourceRetailer;
  parseSnapshot: (
    payload: unknown,
    sourceUrl?: string
  ) => RawCatalogInputRecord[];
  fetchLiveSource: (sourceUrl: string) => Promise<never>;
};

function liveFetchNotAllowed(source: CatalogSourceRetailer): Promise<never> {
  return Promise.reject(
    new Error(
      `${source} live connector is intentionally stubbed. Use official API/feed credentials or ingest local snapshot files.`
    )
  );
}

export const ADAPTERS: Record<CatalogSourceRetailer, CatalogAdapter> = {
  NYKAA: {
    source: "NYKAA",
    parseSnapshot: parseNykaaSnapshot,
    fetchLiveSource: () => liveFetchNotAllowed("NYKAA")
  },
  TIRA: {
    source: "TIRA",
    parseSnapshot: parseTiraSnapshot,
    fetchLiveSource: () => liveFetchNotAllowed("TIRA")
  },
  SEPHORA_INDIA: {
    source: "SEPHORA_INDIA",
    parseSnapshot: parseSephoraSnapshot,
    fetchLiveSource: () => liveFetchNotAllowed("SEPHORA_INDIA")
  }
};
