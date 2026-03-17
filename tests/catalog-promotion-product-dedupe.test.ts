import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findMany: vi.fn(),
  normalizedUpdate: vi.fn(),
  brandUpsert: vi.fn(),
  productFindUnique: vi.fn(),
  productFindFirst: vi.fn(),
  productFindMany: vi.fn(),
  productUpdate: vi.fn(),
  productCreate: vi.fn(),
  shadeUpsert: vi.fn(),
  retailerFind: vi.fn(),
  listingUpsert: vi.fn()
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    catalogNormalizedRecord: {
      findMany: mocks.findMany,
      update: mocks.normalizedUpdate
    },
    brand: {
      upsert: mocks.brandUpsert
    },
    product: {
      findUnique: mocks.productFindUnique,
      findFirst: mocks.productFindFirst,
      findMany: mocks.productFindMany,
      update: mocks.productUpdate,
      create: mocks.productCreate
    },
    shade: {
      upsert: mocks.shadeUpsert
    },
    retailer: {
      findFirstOrThrow: mocks.retailerFind
    },
    productListing: {
      upsert: mocks.listingUpsert
    }
  }
}));

import { promoteApprovedCatalogRecords } from "@/lib/ingestion/service";

describe("catalog promotion product dedupe", () => {
  beforeEach(() => {
    for (const fn of Object.values(mocks)) {
      fn.mockReset();
    }

    mocks.findMany.mockResolvedValue([
      {
        id: "norm-1",
        normalizedBrandName: "Nykaa",
        normalizedBrandSlug: "nykaa",
        normalizedProductName:
          "SKINgenius Sculpting & Hydrating Dewy Foundation",
        normalizedProductSlug:
          "skingenius-sculpting-and-hydrating-dewy-foundation",
        normalizedCategory: "FOUNDATION",
        normalizedShadeName: "True Tan 04",
        normalizedShadeCode: "04",
        inferredUndertone: "WARM",
        inferredDepthNumber: 8,
        inferredDepthBand: "TAN",
        finish: "DEWY",
        coverage: "MEDIUM",
        duplicateShadeKey:
          "nykaa:skingenius-sculpting-and-hydrating-dewy-foundation:FOUNDATION:truetan04",
        sourceConfidence: 1,
        rawRecord: {
          sourceRetailer: "NYKAA",
          scrapedAt: new Date("2026-03-15T10:00:00Z"),
          sourceUrl: "https://www.nykaa.com/skingenius",
          rawProductName: "SKINgenius Sculpting & Hydrating Dewy Foundation",
          rawShadeName: "True Tan 04",
          price: "389",
          imageUrl: "https://img.example.com/tt04.jpg",
          currency: "INR"
        }
      }
    ]);

    mocks.brandUpsert.mockResolvedValue({ id: "brand-nykaa" });
    mocks.productFindUnique.mockResolvedValue(null);
    mocks.productFindFirst.mockResolvedValue({ id: "product-existing" });
    mocks.productUpdate.mockResolvedValue({ id: "product-existing" });
    mocks.shadeUpsert.mockResolvedValue({ id: "shade-1" });
    mocks.retailerFind.mockResolvedValue({ id: "retailer-1" });
    mocks.listingUpsert.mockResolvedValue({ id: "listing-1" });
    mocks.normalizedUpdate.mockResolvedValue({ id: "norm-1" });
  });

  it("reuses existing canonical curated product and avoids creating duplicate product row", async () => {
    const result = await promoteApprovedCatalogRecords({
      category: "FOUNDATION"
    });

    expect(result.promoted).toBe(1);
    expect(mocks.productCreate).not.toHaveBeenCalled();
    expect(mocks.productUpdate).toHaveBeenCalledTimes(1);
    expect(mocks.productUpdate.mock.calls[0][0].where.id).toBe(
      "product-existing"
    );
  });
});
