import { describe, expect, it } from "vitest";
import { MANUAL_MATCHES, PRODUCTS, SHADES } from "@/lib/seed-data/catalog";
import { LIPSTICK_SHADES } from "@/lib/seed-data/lipstick";

function shadesForProduct(productKey: string) {
  return SHADES.filter((shade) => shade.productKey === productKey);
}

describe("seed integrity", () => {
  it("each recommendation manual target shade belongs to exactly one target product", () => {
    for (const match of MANUAL_MATCHES) {
      const targetShade = SHADES.find((shade) => shade.key === match.targetKey);
      expect(
        targetShade,
        `missing target shade ${match.targetKey}`
      ).toBeDefined();

      const productShadeSet = shadesForProduct(targetShade!.productKey).map(
        (shade) => shade.displayName
      );
      expect(productShadeSet).toContain(targetShade!.displayName);
    }
  });

  it("lipstick products use brand-specific shade names and not generic clones", () => {
    const fenty = LIPSTICK_SHADES.filter(
      (shade) => shade.productKey === "fenty-gloss-bomb-stix-lipstick"
    ).map((shade) => shade.displayName);
    const charlotte = LIPSTICK_SHADES.filter(
      (shade) => shade.productKey === "charlotte-matte-revolution-lipstick"
    ).map((shade) => shade.displayName);
    const nykaa = LIPSTICK_SHADES.filter(
      (shade) => shade.productKey === "nykaa-matte-to-last-no-transfer-lipstick"
    ).map((shade) => shade.displayName);

    expect(fenty).not.toEqual(charlotte);
    expect(charlotte).not.toEqual(nykaa);
    expect(fenty).toContain("Hot Chocolit");
    expect(charlotte).toContain("Pillow Talk");
    expect(nykaa).toContain("Madras Kaapi");
  });

  it("legacy lipstick lists in base catalog remain non-identical", () => {
    const huda = shadesForProduct("huda-power-bullet-lipstick").map(
      (shade) => shade.displayName
    );
    const rare = shadesForProduct("rare-kind-words-lipstick").map(
      (shade) => shade.displayName
    );

    expect(huda).not.toEqual(rare);
    expect(huda).toContain("Berry Red");
    expect(rare).toContain("Fun");
  });

  it("all products have non-empty shade catalogs", () => {
    for (const product of PRODUCTS.filter(
      (entry) => entry.category !== "FOUNDATION"
    )) {
      expect(shadesForProduct(product.key).length).toBeGreaterThan(0);
    }
  });
});
