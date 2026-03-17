import { beforeEach, describe, expect, it, vi } from "vitest";

const { findManyMock } = vi.hoisted(() => ({
  findManyMock: vi.fn()
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    catalogNormalizedRecord: {
      findMany: findManyMock
    }
  }
}));

import { promoteApprovedCatalogRecords } from "@/lib/ingestion/service";

describe("catalog promotion category gating", () => {
  beforeEach(() => {
    findManyMock.mockReset();
    findManyMock.mockResolvedValue([
      {
        id: "n1",
        normalizedBrandSlug: "nykaa",
        duplicateShadeKey: "nykaa:skingenius:foundation:truetan04",
        normalizedCategory: "FOUNDATION",
        sourceConfidence: 0.9,
        normalizedBrandName: "Nykaa",
        normalizedProductName:
          "SKINgenius Sculpting & Hydrating Dewy Foundation",
        normalizedProductSlug: "skingenius-sculpting-hydrating-dewy-foundation",
        normalizedShadeName: "True Tan 04",
        normalizedShadeCode: "04",
        inferredUndertone: "WARM",
        inferredDepthNumber: 8,
        inferredDepthBand: "TAN",
        finish: "DEWY",
        coverage: "MEDIUM",
        rawRecord: {
          sourceRetailer: "NYKAA",
          scrapedAt: new Date("2026-03-15T10:00:00Z"),
          sourceUrl: "https://example.com/p/1",
          rawProductName: "SKINgenius Sculpting & Hydrating Dewy Foundation",
          rawShadeName: "True Tan 04",
          price: { toString: () => "389.00" },
          imageUrl: "https://example.com/1.jpg",
          currency: "INR"
        }
      }
    ]);
  });

  it("queries approved normalized FOUNDATION records by default", async () => {
    await promoteApprovedCatalogRecords({ dryRun: true });

    expect(findManyMock).toHaveBeenCalledTimes(1);
    const query = findManyMock.mock.calls[0][0];
    expect(query.where.reviewStatus).toBe("APPROVED");
    expect(query.where.normalizedCategory).toBe("FOUNDATION");
  });

  it("allows explicit category override", async () => {
    await promoteApprovedCatalogRecords({
      category: "CONCEALER",
      dryRun: true
    });

    const query = findManyMock.mock.calls[0][0];
    expect(query.where.normalizedCategory).toBe("CONCEALER");
  });
});
