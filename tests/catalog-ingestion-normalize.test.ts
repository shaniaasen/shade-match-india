import { describe, expect, it } from "vitest";
import { normalizeRawCatalogRecord } from "@/lib/ingestion/normalize";
import { RawCatalogInputRecord } from "@/lib/ingestion/types";

function sampleRaw(
  overrides?: Partial<RawCatalogInputRecord>
): RawCatalogInputRecord {
  return {
    sourceRetailer: "NYKAA",
    sourceUrl: "https://www.nykaa.com/example-product/p/123",
    rawBrandName: "Nykaa",
    rawProductName: "SKINgenius Sculpting & Hydrating Dewy Foundation",
    rawCategory: "Foundation",
    rawShadeName: "True Tan 04",
    price: 389,
    currency: "INR",
    imageUrl: "https://cdn.example.com/image.jpg",
    description: "Hydrating dewy medium coverage foundation",
    scrapedAt: new Date().toISOString(),
    ...overrides
  };
}

describe("catalog normalization", () => {
  it("normalizes brand/product/category/shade into canonical fields", () => {
    const normalized = normalizeRawCatalogRecord(sampleRaw());
    expect(normalized.normalizedBrandName).toBe("Nykaa");
    expect(normalized.normalizedBrandSlug).toBe("nykaa");
    expect(normalized.normalizedProductSlug).toContain("skingenius");
    expect(normalized.normalizedCategory).toBe("FOUNDATION");
    expect(normalized.normalizedShadeName).toBe("True Tan 04");
    expect(normalized.normalizedShadeCode).toBe("04");
    expect(normalized.inferredDepthNumber).toBe(8);
    expect(normalized.inferredUndertone).toBe("WARM");
    expect(normalized.inferredDepthBand).toBe("TAN");
  });

  it("creates stable duplicate keys for formatting variants", () => {
    const a = normalizeRawCatalogRecord(
      sampleRaw({ rawShadeName: "True Tan 04" })
    );
    const b = normalizeRawCatalogRecord(
      sampleRaw({ rawShadeName: "True-Tan 04 " })
    );
    expect(a.duplicateProductKey).toBe(b.duplicateProductKey);
    expect(a.duplicateShadeKey).toBe(b.duplicateShadeKey);
  });

  it("derives finish and coverage confidence from raw text", () => {
    const normalized = normalizeRawCatalogRecord(
      sampleRaw({
        description: "Soft matte, full coverage long wear",
        rawCategory: "Foundation"
      })
    );
    expect(normalized.finish).toBe("SOFT_MATTE");
    expect(normalized.coverage).toBe("FULL");
    expect(normalized.sourceConfidence).toBeGreaterThan(0.7);
  });

  it("keeps complexion-specific inference scoped to complexion categories", () => {
    const normalized = normalizeRawCatalogRecord(
      sampleRaw({
        rawCategory: "Lipstick",
        rawProductName: "Matte to Last No Transfer Long Lasting Lipstick",
        rawShadeName: "Chai"
      })
    );
    expect(normalized.normalizedCategory).toBe("LIPSTICK");
    expect(normalized.inferredDepthNumber).toBeGreaterThanOrEqual(2);
    expect(normalized.inferredUndertone).not.toBeNull();
    expect(normalized.inferredDepthBand).toBeNull();
  });

  it("normalizes concealer category variants and infers concealer metadata", () => {
    const normalized = normalizeRawCatalogRecord(
      sampleRaw({
        rawBrandName: "Maybelline New York",
        rawProductName: "Instant Age Rewind Eraser Concealer",
        rawCategory: "Brightening Concealer",
        rawShadeName: "150 Neutralizer",
        description: "Brightening under-eye correcting concealer"
      })
    );
    expect(normalized.normalizedCategory).toBe("CONCEALER");
    expect(normalized.inferredConcealerUseCase).toBe("CORRECTING");
    expect(normalized.inferredIsCorrectorLike).toBe(true);
    expect(normalized.inferredUndertone).toBe("NEUTRAL");
  });

  it("keeps ambiguous non-concealer labels out of canonical CONCEALER", () => {
    const normalized = normalizeRawCatalogRecord(
      sampleRaw({
        rawCategory: "Contour Palette",
        rawProductName: "Face Sculpt Duo",
        rawShadeName: "Medium",
        description: ""
      })
    );
    expect(normalized.normalizedCategory).toBeNull();
    expect(normalized.inferredConcealerUseCase).toBeNull();
  });

  it("normalizes lipstick variants and infers conservative color-family hints", () => {
    const normalized = normalizeRawCatalogRecord(
      sampleRaw({
        rawBrandName: "M.A.C",
        rawProductName: "MACximal Matte Mini Lipstick",
        rawCategory: "Matte Lipstick",
        rawShadeName: "Ruby Woo",
        description: "Iconic matte lipstick"
      })
    );

    expect(normalized.normalizedCategory).toBe("LIPSTICK");
    expect(normalized.inferredLipstickColorFamily).toBe("BLUE_RED");
    expect(normalized.inferredLipstickToneDepth).toBeGreaterThanOrEqual(2);
    expect(normalized.normalizedShadeName).toBe("Ruby Woo");
  });

  it("does not classify lip balm/tinted balm rows as lipstick", () => {
    const normalized = normalizeRawCatalogRecord(
      sampleRaw({
        rawCategory: "Tinted Balm",
        rawProductName: "Hydrating Tinted Lip Balm",
        rawShadeName: "Rose"
      })
    );
    expect(normalized.normalizedCategory).toBeNull();
    expect(normalized.inferredLipstickColorFamily).toBeNull();
  });

  it("maps powder, cream, and liquid blush categories into canonical BLUSH", () => {
    const powder = normalizeRawCatalogRecord(
      sampleRaw({
        rawBrandName: "M.A.C",
        rawProductName: "Powder Blush",
        rawCategory: "Powder Blush",
        rawShadeName: "Warm Soul"
      })
    );
    const cream = normalizeRawCatalogRecord(
      sampleRaw({
        rawBrandName: "Kay Beauty",
        rawProductName: "Creme Blush",
        rawCategory: "Cream Blush",
        rawShadeName: "Soft Flush"
      })
    );
    const liquid = normalizeRawCatalogRecord(
      sampleRaw({
        rawBrandName: "Rare Beauty",
        rawProductName: "Soft Pinch Liquid Blush",
        rawCategory: "Liquid Blush",
        rawShadeName: "Hope"
      })
    );

    expect(powder.normalizedCategory).toBe("BLUSH");
    expect(cream.normalizedCategory).toBe("BLUSH");
    expect(liquid.normalizedCategory).toBe("BLUSH");
    expect(powder.inferredBlushFormat).toBe("POWDER");
    expect(cream.inferredBlushFormat).toBe("CREAM");
    expect(liquid.inferredBlushFormat).toBe("LIQUID");
  });

  it("does not auto-classify mixed/ambiguous blush-adjacent products", () => {
    const ambiguous = normalizeRawCatalogRecord(
      sampleRaw({
        rawCategory: "Lip and Cheek",
        rawProductName: "Lip and Cheek Duo",
        rawShadeName: "Rosy Glow"
      })
    );
    expect(ambiguous.normalizedCategory).toBeNull();
    expect(ambiguous.sourceConfidence).toBeLessThan(1);
  });
});
