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

describe("catalog promotion concealer dedupe", () => {
  beforeEach(() => {
    for (const fn of Object.values(mocks)) {
      fn.mockReset();
    }

    mocks.findMany.mockResolvedValue([
      {
        id: "norm-c1",
        normalizedBrandName: "Maybelline",
        normalizedBrandSlug: "maybelline",
        normalizedProductName: "Instant Age Rewind Eraser Concealer",
        normalizedProductSlug: "instant-age-rewind-eraser-concealer",
        normalizedCategory: "CONCEALER",
        normalizedShadeName: "150 Neutralizer",
        normalizedShadeCode: "150",
        inferredUndertone: "GOLDEN",
        inferredDepthNumber: 5,
        inferredDepthBand: "MEDIUM",
        inferredConcealerUseCase: "CORRECTING",
        inferredBrighteningOffset: null,
        inferredIsCorrectorLike: true,
        finish: "NATURAL",
        coverage: "MEDIUM",
        duplicateShadeKey:
          "maybelline:instant-age-rewind-eraser-concealer:CONCEALER:150neutralizer",
        sourceConfidence: 0.95,
        rawRecord: {
          sourceRetailer: "NYKAA",
          scrapedAt: new Date("2026-03-15T10:00:00Z"),
          sourceUrl: "https://www.nykaa.com/age-rewind",
          rawProductName: "Instant Age Rewind Eraser Concealer",
          rawShadeName: "150 Neutralizer",
          price: "699",
          imageUrl: "https://img.example.com/150.jpg",
          currency: "INR"
        }
      }
    ]);

    mocks.brandUpsert.mockResolvedValue({ id: "brand-maybelline" });
    mocks.productFindUnique.mockResolvedValue(null);
    mocks.productFindFirst.mockResolvedValue({ id: "product-existing" });
    mocks.productUpdate.mockResolvedValue({ id: "product-existing" });
    mocks.shadeUpsert.mockResolvedValue({ id: "shade-1" });
    mocks.retailerFind.mockResolvedValue({ id: "retailer-1" });
    mocks.listingUpsert.mockResolvedValue({ id: "listing-1" });
    mocks.normalizedUpdate.mockResolvedValue({ id: "norm-c1" });
  });

  it("reuses existing canonical concealer product on repeated promotion runs", async () => {
    const result = await promoteApprovedCatalogRecords({
      category: "CONCEALER"
    });

    expect(result.promoted).toBe(1);
    expect(mocks.productCreate).not.toHaveBeenCalled();
    expect(mocks.productUpdate).toHaveBeenCalledTimes(1);
    expect(mocks.shadeUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        update: expect.objectContaining({
          concealerUseCase: "CORRECTING",
          isCorrectorLike: true
        }),
        create: expect.objectContaining({
          concealerUseCase: "CORRECTING",
          isCorrectorLike: true
        })
      })
    );
  });
});
