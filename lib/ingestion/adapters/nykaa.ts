import { CatalogSourceRetailer } from "@prisma/client";
import { RawCatalogInputRecord } from "@/lib/ingestion/types";

type SnapshotItem = {
  url?: string;
  brand?: string;
  productName?: string;
  category?: string;
  shadeName?: string;
  shades?: Array<
    | string
    | {
        name?: string;
        price?: number;
        imageUrl?: string;
        swatchHex?: string;
        payload?: unknown;
      }
  >;
  price?: number;
  currency?: string;
  imageUrl?: string;
  description?: string;
  scrapedAt?: string;
  payload?: unknown;
};

function toItems(payload: unknown): SnapshotItem[] {
  if (Array.isArray(payload)) return payload as SnapshotItem[];
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { items?: unknown[] }).items)
  ) {
    return (payload as { items: SnapshotItem[] }).items;
  }
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { products?: unknown[] }).products)
  ) {
    return (payload as { products: SnapshotItem[] }).products;
  }
  return [];
}

export function parseNykaaSnapshot(
  payload: unknown,
  sourceUrl?: string
): RawCatalogInputRecord[] {
  const items = toItems(payload);
  const records: RawCatalogInputRecord[] = [];

  for (const item of items) {
    const base = {
      sourceRetailer: "NYKAA" as CatalogSourceRetailer,
      sourceUrl: item.url ?? sourceUrl ?? "",
      rawBrandName: item.brand ?? null,
      rawProductName: item.productName ?? null,
      rawCategory: item.category ?? null,
      currency: item.currency ?? "INR",
      description: item.description ?? null,
      scrapedAt: item.scrapedAt ? new Date(item.scrapedAt) : new Date()
    };

    if (Array.isArray(item.shades) && item.shades.length > 0) {
      for (const shade of item.shades) {
        const shadeName =
          typeof shade === "string" ? shade : (shade.name ?? null);
        const shadePrice =
          typeof shade === "string" ? null : (shade.price ?? null);
        const shadeImage =
          typeof shade === "string" ? null : (shade.imageUrl ?? null);
        const shadePayload =
          typeof shade === "string"
            ? { shadeName: shade }
            : (shade.payload ?? shade);

        records.push({
          ...base,
          rawShadeName: shadeName,
          price: shadePrice ?? item.price ?? null,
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
      rawShadeName: item.shadeName ?? null,
      price: item.price ?? null,
      currency: item.currency ?? "INR",
      imageUrl: item.imageUrl ?? null,
      rawPayload: (item.payload ?? item) as Record<string, unknown>
    });
  }

  return records.filter((record) =>
    Boolean(record.sourceUrl && record.rawProductName)
  );
}
