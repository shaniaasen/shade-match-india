import { describe, expect, it } from "vitest";
import { normalizeBlushShade } from "@/lib/blush/normalization";

describe("blush normalization", () => {
  it("infers format from product context and family from shade name", () => {
    const liquid = normalizeBlushShade({
      brandSlug: "rare-beauty",
      productSlug: "soft-pinch-liquid-blush",
      productName: "Soft Pinch Liquid Blush",
      shadeName: "Hope",
      description: "Weightless liquid blush",
      finish: "RADIANT"
    });

    const powder = normalizeBlushShade({
      brandSlug: "mac",
      productSlug: "powder-blush",
      productName: "Powder Blush",
      shadeName: "Warm Soul",
      description: "Silky powder blush",
      finish: "NATURAL"
    });

    expect(liquid.format).toBe("LIQUID");
    expect(powder.format).toBe("POWDER");
    expect(liquid.colorFamily).toBeTruthy();
    expect(powder.colorFamily).toBeTruthy();
  });

  it("assigns conservative intensity and undertone bias", () => {
    const berry = normalizeBlushShade({
      brandSlug: "fenty-beauty",
      productSlug: "cheeks-out-freestyle-cream-blush",
      productName: "Cheeks Out Freestyle Cream Blush",
      shadeName: "Berry Pop",
      finish: "RADIANT"
    });

    expect(berry.colorFamily).toBe("BERRY");
    expect(berry.intensity).toBeGreaterThanOrEqual(6);
    expect(berry.undertoneBias).toBe("RED_NEUTRAL");
  });
});
