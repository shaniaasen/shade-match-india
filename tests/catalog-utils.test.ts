import { describe, expect, it } from "vitest";
import {
  dedupeAndSortOptions,
  resolveDisplayName,
  slugToLabel
} from "@/lib/catalog/options";
import {
  applyBrandSelection,
  applyCategorySelection,
  applyProductSelection,
  SearchSelectionState
} from "@/lib/search/selection";

describe("catalog option utilities", () => {
  it("deduplicates options by id and sorts by name", () => {
    const options = dedupeAndSortOptions([
      { id: "2", name: "Kay Beauty" },
      { id: "1", name: "Huda Beauty" },
      { id: "2", name: "Kay Beauty duplicate" }
    ]);

    expect(options).toHaveLength(2);
    expect(options[0].name).toBe("Huda Beauty");
    expect(options[1].name).toBe("Kay Beauty");
  });

  it("formats display labels with name first and slug fallback", () => {
    expect(resolveDisplayName("Huda Beauty", "huda-beauty")).toBe(
      "Huda Beauty"
    );
    expect(resolveDisplayName("", "fauxfilter-luminous-matte-concealer")).toBe(
      "Fauxfilter Luminous Matte Concealer"
    );
    expect(slugToLabel("lip-liner")).toBe("Lip Liner");
  });
});

describe("selector dependency reset", () => {
  const base: SearchSelectionState = {
    category: "FOUNDATION",
    brandId: "brand-1",
    productId: "product-1",
    shadeId: "shade-1"
  };

  it("resets brand/product/shade on category change", () => {
    const next = applyCategorySelection(base, "CONCEALER");
    expect(next.brandId).toBe("");
    expect(next.productId).toBe("");
    expect(next.shadeId).toBe("");
  });

  it("resets product/shade on brand change", () => {
    const next = applyBrandSelection(base, "brand-2");
    expect(next.brandId).toBe("brand-2");
    expect(next.productId).toBe("");
    expect(next.shadeId).toBe("");
  });

  it("resets shade on product change", () => {
    const next = applyProductSelection(base, "product-2");
    expect(next.productId).toBe("product-2");
    expect(next.shadeId).toBe("");
  });
});
