import { CatalogSourceRetailer } from "@prisma/client";
import { RawCatalogInputRecord } from "@/lib/ingestion/types";

type SnapshotItem = {
  sourceUrl?: string;
  brand?: string;
  product?: string;
  category?: string;
  shade?: string;
  shades?: Array<
    | string
    | {
        name?: string;
        priceInr?: number;
        imageUrl?: string;
        swatchHex?: string;
        payload?: unknown;
      }
  >;
  priceInr?: number;
  imageUrl?: string;
  details?: string;
  scrapedAt?: string;
  payload?: unknown;
};

function toItems(payload: unknown): SnapshotItem[] {
  if (Array.isArray(payload)) return payload as SnapshotItem[];
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { products?: unknown[] }).products)
  ) {
    return (payload as { products: SnapshotItem[] }).products;
  }
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { items?: unknown[] }).items)
  ) {
    return (payload as { items: SnapshotItem[] }).items;
  }
  return [];
}

export function parseSephoraSnapshot(
  payload: unknown,
  sourceUrl?: string
): RawCatalogInputRecord[] {
  const items = toItems(payload);
  const records: RawCatalogInputRecord[] = [];

  for (const item of items) {
    const base = {
      sourceRetailer: "SEPHORA_INDIA" as CatalogSourceRetailer,
      sourceUrl: item.sourceUrl ?? sourceUrl ?? "",
      rawBrandName: item.brand ?? null,
      rawProductName: item.product ?? null,
      rawCategory: item.category ?? null,
      currency: "INR",
      description: item.details ?? null,
      scrapedAt: item.scrapedAt ? new Date(item.scrapedAt) : new Date()
    };

    if (Array.isArray(item.shades) && item.shades.length > 0) {
      for (const shade of item.shades) {
        const shadeName =
          typeof shade === "string" ? shade : (shade.name ?? null);
        const shadePrice =
          typeof shade === "string" ? null : (shade.priceInr ?? null);
        const shadeImage =
          typeof shade === "string" ? null : (shade.imageUrl ?? null);
        const shadePayload =
          typeof shade === "string"
            ? { shadeName: shade }
            : (shade.payload ?? shade);

        records.push({
          ...base,
          rawShadeName: shadeName,
          price: shadePrice ?? item.priceInr ?? null,
          imageUrl: shadeImage ?? item.imageUrl ?? null,
          rawPayload: {
            ...(item.payload ?? item),
            shade: shadePayload
          } as Record<string, unknown>
        });
      }
      continue;
    }

    records.push({
      ...base,
      rawShadeName: item.shade ?? null,
      price: item.priceInr ?? null,
      imageUrl: item.imageUrl ?? null,
      rawPayload: (item.payload ?? item) as Record<string, unknown>
    });
  }

  return records.filter((record) =>
    Boolean(record.sourceUrl && record.rawProductName)
  );
}
