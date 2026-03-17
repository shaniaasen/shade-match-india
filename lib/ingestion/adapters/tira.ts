import { CatalogSourceRetailer } from "@prisma/client";
import { RawCatalogInputRecord } from "@/lib/ingestion/types";

type SnapshotItem = {
  productUrl?: string;
  brandName?: string;
  title?: string;
  categoryLabel?: string;
  variantName?: string;
  variants?: Array<
    | string
    | {
        name?: string;
        salePrice?: number;
        image?: string;
        swatchHex?: string;
        payload?: unknown;
      }
  >;
  salePrice?: number;
  currencyCode?: string;
  image?: string;
  claims?: string;
  scrapedAt?: string;
  payload?: unknown;
};

function toItems(payload: unknown): SnapshotItem[] {
  if (Array.isArray(payload)) return payload as SnapshotItem[];
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { records?: unknown[] }).records)
  ) {
    return (payload as { records: SnapshotItem[] }).records;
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

export function parseTiraSnapshot(
  payload: unknown,
  sourceUrl?: string
): RawCatalogInputRecord[] {
  const items = toItems(payload);
  const records: RawCatalogInputRecord[] = [];

  for (const item of items) {
    const base = {
      sourceRetailer: "TIRA" as CatalogSourceRetailer,
      sourceUrl: item.productUrl ?? sourceUrl ?? "",
      rawBrandName: item.brandName ?? null,
      rawProductName: item.title ?? null,
      rawCategory: item.categoryLabel ?? null,
      currency: item.currencyCode ?? "INR",
      description: item.claims ?? null,
      scrapedAt: item.scrapedAt ? new Date(item.scrapedAt) : new Date()
    };

    if (Array.isArray(item.variants) && item.variants.length > 0) {
      for (const variant of item.variants) {
        const variantName =
          typeof variant === "string" ? variant : (variant.name ?? null);
        const variantPrice =
          typeof variant === "string" ? null : (variant.salePrice ?? null);
        const variantImage =
          typeof variant === "string" ? null : (variant.image ?? null);
        const variantPayload =
          typeof variant === "string"
            ? { variantName: variant }
            : (variant.payload ?? variant);

        records.push({
          ...base,
          rawShadeName: variantName,
          price: variantPrice ?? item.salePrice ?? null,
          imageUrl: variantImage ?? item.image ?? null,
          rawPayload: {
            ...(item.payload ?? item),
            variant: variantPayload
          } as Record<string, unknown>
        });
      }
      continue;
    }

    records.push({
      ...base,
      rawShadeName: item.variantName ?? null,
      price: item.salePrice ?? null,
      imageUrl: item.image ?? null,
      rawPayload: (item.payload ?? item) as Record<string, unknown>
    });
  }

  return records.filter((record) =>
    Boolean(record.sourceUrl && record.rawProductName)
  );
}
