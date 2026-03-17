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

describe("catalog promotion blush dedupe", () => {
  beforeEach(() => {
    for (const fn of Object.values(mocks)) fn.mockReset();

    mocks.findMany.mockResolvedValue([
      {
        id: "norm-b1",
        normalizedBrandName: "Rare Beauty",
        normalizedBrandSlug: "rare-beauty",
        normalizedProductName: "Soft Pinch Liquid Blush",
        normalizedProductSlug: "soft-pinch-liquid-blush",
        normalizedCategory: "BLUSH",
        normalizedShadeName: "Hope",
        normalizedShadeCode: null,
        inferredUndertone: "PEACH",
        inferredDepthNumber: 5,
        inferredDepthBand: null,
        inferredConcealerUseCase: null,
        inferredBrighteningOffset: null,
        inferredIsCorrectorLike: null,
        inferredLipstickColorFamily: null,
        inferredLipstickSubFamily: null,
        inferredLipstickToneDepth: null,
        inferredLipstickUndertoneBias: null,
        inferredBlushFormat: "LIQUID",
        inferredBlushColorFamily: "ROSE_PINK",
        inferredBlushIntensity: 5,
        inferredBlushUndertoneBias: "PEACH",
        finish: "RADIANT",
        coverage: null,
        duplicateShadeKey: "rare-beauty:soft-pinch-liquid-blush:BLUSH:hope",
        sourceConfidence: 0.95,
        rawRecord: {
          sourceRetailer: "SEPHORA_INDIA",
          scrapedAt: new Date("2026-03-15T10:00:00Z"),
          sourceUrl: "https://www.sephora.in/rare-soft-pinch",
          rawProductName: "Soft Pinch Liquid Blush",
          rawShadeName: "Hope",
          price: "2590",
          imageUrl: "https://img.example.com/hope.jpg",
          currency: "INR"
        }
      }
    ]);

    mocks.brandUpsert.mockResolvedValue({ id: "brand-rare" });
    mocks.productFindUnique.mockResolvedValue(null);
    mocks.productFindFirst.mockResolvedValue({ id: "product-existing" });
    mocks.productUpdate.mockResolvedValue({ id: "product-existing" });
    mocks.shadeUpsert.mockResolvedValue({ id: "shade-1" });
    mocks.retailerFind.mockResolvedValue({ id: "retailer-1" });
    mocks.listingUpsert.mockResolvedValue({ id: "listing-1" });
    mocks.normalizedUpdate.mockResolvedValue({ id: "norm-b1" });
  });

  it("reuses canonical blush product and preserves blush family/format metadata", async () => {
    const result = await promoteApprovedCatalogRecords({ category: "BLUSH" });

    expect(result.promoted).toBe(1);
    expect(mocks.productCreate).not.toHaveBeenCalled();
    expect(mocks.shadeUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        update: expect.objectContaining({
          colorFamily: "ROSE_PINK",
          intensity: 5,
          hexApprox: expect.stringMatching(/^#[0-9a-f]{6}$/i),
          shadeMetadata: expect.objectContaining({ format: "LIQUID" })
        })
      })
    );
  });
});
