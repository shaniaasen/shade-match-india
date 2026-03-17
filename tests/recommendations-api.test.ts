import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/recommendations/route";

vi.mock("@/lib/services/recommendations-service", () => ({
  getRecommendations: vi.fn(async () => ({
    selectedShade: {
      id: "shade-1",
      brand: "Huda Beauty",
      product: "Power Bullet Matte Lipstick",
      productId: "product-1",
      shadeName: "Prom Night",
      undertone: "RED_NEUTRAL",
      normalizedDepth: 8,
      concealerUseCase: "SKIN_MATCH",
      finish: "MATTE",
      coverage: "FULL",
      skinTypeTags: ["NORMAL"],
      listing: null
    },
    alternatives: [
      {
        targetShadeId: "shade-2",
        brand: "Rare Beauty",
        product: "Kind Words Matte Lipstick",
        targetShadeDisplayName: "Fun",
        confidenceScore: 84,
        confidenceLabel: "STRONG_MATCH",
        confidenceLabelText: "Strong Match",
        explanation:
          "Very close color family and intensity with a similar finish.",
        finish: "MATTE",
        coverage: "FULL",
        skinTypeTags: ["NORMAL"],
        undertone: "RED_NEUTRAL",
        normalizedDepth: 8,
        concealerUseCase: "SKIN_MATCH",
        noteTag: "Premium",
        listing: null,
        matchBasis: {}
      }
    ],
    meta: {
      total: 1,
      generatedAt: new Date().toISOString(),
      method: "rule-based"
    }
  }))
}));

describe("POST /api/recommendations", () => {
  it("returns payload with target shade identity fields", async () => {
    const req = new NextRequest("http://localhost/api/recommendations", {
      method: "POST",
      body: JSON.stringify({
        category: "LIPSTICK",
        brandId: "brand-1",
        productId: "product-1",
        shadeId: "shade-1"
      })
    });

    const response = await POST(req);
    expect(response.status).toBe(200);

    const json = await response.json();
    expect(json.alternatives).toHaveLength(1);
    expect(json.alternatives[0].targetShadeId).toBe("shade-2");
    expect(json.alternatives[0].targetShadeDisplayName).toBe("Fun");
    expect(json.alternatives[0].concealerUseCase).toBe("SKIN_MATCH");
  });

  it("returns 400 for invalid payload", async () => {
    const req = new NextRequest("http://localhost/api/recommendations", {
      method: "POST",
      body: JSON.stringify({ category: "LIP_GLOSS" })
    });

    const response = await POST(req);
    expect(response.status).toBe(400);
  });
});
