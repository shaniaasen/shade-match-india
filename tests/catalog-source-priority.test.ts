import { describe, expect, it } from "vitest";
import {
  BLUSH_BRAND_SOURCE_PRIORITY,
  BRAND_SOURCE_PRIORITY,
  getBrandSourcePriority,
  sourceRankForBrand
} from "@/lib/ingestion/source-priority";

describe("catalog source priority config", () => {
  it("contains required brand-level primary mappings", () => {
    expect(BRAND_SOURCE_PRIORITY["fenty-beauty"]?.primary).toBe("TIRA");
    expect(BRAND_SOURCE_PRIORITY["nykaa"]?.primary).toBe("NYKAA");
    expect(BRAND_SOURCE_PRIORITY["rare-beauty"]?.primary).toBe("SEPHORA_INDIA");
    expect(BRAND_SOURCE_PRIORITY["mars"]?.primary).toBe("NYKAA");
    expect(BRAND_SOURCE_PRIORITY["kay-beauty"]?.primary).toBe("NYKAA");
    expect(BRAND_SOURCE_PRIORITY["loreal-paris"]?.primary).toBe("NYKAA");
    expect(BRAND_SOURCE_PRIORITY["mac"]?.primary).toBe("NYKAA");
    expect(BRAND_SOURCE_PRIORITY["maybelline"]?.primary).toBe("NYKAA");
    expect(BRAND_SOURCE_PRIORITY["tirtir"]?.primary).toBe("TIRA");
    expect(BRAND_SOURCE_PRIORITY["huda-beauty"]?.primary).toBe("TIRA");
    expect(BRAND_SOURCE_PRIORITY["faces-canada"]?.primary).toBe("NYKAA");
    expect(BRAND_SOURCE_PRIORITY["kiko-milano"]?.primary).toBe("TIRA");
    expect(BRAND_SOURCE_PRIORITY["charlotte-tilbury"]?.primary).toBe("NYKAA");
    expect(BRAND_SOURCE_PRIORITY["elf-cosmetics"]?.primary).toBe("NYKAA");
    expect(BRAND_SOURCE_PRIORITY["dior"]?.primary).toBe("NYKAA");
    expect(BRAND_SOURCE_PRIORITY["nars"]?.primary).toBe("NYKAA");
    expect(BRAND_SOURCE_PRIORITY["renee"]?.primary).toBe("NYKAA");
    expect(BRAND_SOURCE_PRIORITY["kiro"]?.primary).toBe("TIRA");
    expect(BRAND_SOURCE_PRIORITY["sugar"]?.primary).toBe("TIRA");
  });

  it("provides fallback list support and source ranking", () => {
    const rule = getBrandSourcePriority("fenty-beauty");
    expect(rule.fallbacks.length).toBeGreaterThan(0);
    expect(sourceRankForBrand("fenty-beauty", "TIRA")).toBe(0);
    expect(sourceRankForBrand("fenty-beauty", "SEPHORA_INDIA")).toBeGreaterThan(
      0
    );
  });

  it("supports category-specific blush source priorities", () => {
    expect(BLUSH_BRAND_SOURCE_PRIORITY["huda-beauty"]?.primary).toBe("NYKAA");
    expect(getBrandSourcePriority("huda-beauty", "BLUSH").primary).toBe(
      "NYKAA"
    );
    expect(getBrandSourcePriority("huda-beauty", "FOUNDATION").primary).toBe(
      "TIRA"
    );
    expect(sourceRankForBrand("rare-beauty", "SEPHORA_INDIA", "BLUSH")).toBe(0);
  });
});
