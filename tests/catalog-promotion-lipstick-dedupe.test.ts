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

describe("catalog promotion lipstick dedupe", () => {
  beforeEach(() => {
    for (const fn of Object.values(mocks)) fn.mockReset();

    mocks.findMany.mockResolvedValue([
      {
        id: "norm-l1",
        normalizedBrandName: "MAC",
        normalizedBrandSlug: "mac",
        normalizedProductName: "MACximal Matte Mini Lipstick",
        normalizedProductSlug: "macximal-matte-mini-lipstick",
        normalizedCategory: "LIPSTICK",
        normalizedShadeName: "Ruby Woo",
        normalizedShadeCode: null,
        inferredUndertone: "COOL",
        inferredDepthNumber: 7,
        inferredDepthBand: null,
        inferredConcealerUseCase: null,
        inferredBrighteningOffset: null,
        inferredIsCorrectorLike: null,
        inferredLipstickColorFamily: "BLUE_RED",
        inferredLipstickSubFamily: null,
        inferredLipstickToneDepth: 7,
        inferredLipstickUndertoneBias: "COOL",
        finish: "MATTE",
        coverage: null,
        duplicateShadeKey: "mac:macximal-matte-mini-lipstick:LIPSTICK:rubywoo",
        sourceConfidence: 0.95,
        rawRecord: {
          sourceRetailer: "NYKAA",
          scrapedAt: new Date("2026-03-15T10:00:00Z"),
          sourceUrl: "https://www.nykaa.com/macximal",
          rawProductName: "MACximal Matte Mini Lipstick",
          rawShadeName: "Ruby Woo",
          price: "1450",
          imageUrl: "https://img.example.com/ruby-woo.jpg",
          currency: "INR"
        }
      }
    ]);

    mocks.brandUpsert.mockResolvedValue({ id: "brand-mac" });
    mocks.productFindUnique.mockResolvedValue(null);
    mocks.productFindFirst.mockResolvedValue({ id: "product-existing" });
    mocks.productUpdate.mockResolvedValue({ id: "product-existing" });
    mocks.shadeUpsert.mockResolvedValue({ id: "shade-1" });
    mocks.retailerFind.mockResolvedValue({ id: "retailer-1" });
    mocks.listingUpsert.mockResolvedValue({ id: "listing-1" });
    mocks.normalizedUpdate.mockResolvedValue({ id: "norm-l1" });
  });

  it("reuses canonical lipstick product and preserves color-family hint", async () => {
    const result = await promoteApprovedCatalogRecords({
      category: "LIPSTICK"
    });

    expect(result.promoted).toBe(1);
    expect(mocks.productCreate).not.toHaveBeenCalled();
    expect(mocks.shadeUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        update: expect.objectContaining({
          colorFamily: "BLUE_RED",
          intensity: 7
        }),
        create: expect.objectContaining({
          colorFamily: "BLUE_RED",
          intensity: 7
        })
      })
    );
  });
});
