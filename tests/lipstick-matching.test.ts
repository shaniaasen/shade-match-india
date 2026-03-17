import { describe, expect, it } from "vitest";
import {
  generateExplanation,
  rankAlternatives,
  scoreShadePair
} from "@/lib/recommendation-engine";
import { ShadeWithProduct } from "@/types/domain";

function lipstickShade(input: {
  id: string;
  productId: string;
  brandId: string;
  brandName: string;
  productName: string;
  shadeName: string;
  colorFamily: string;
  finish: "MATTE" | "RADIANT" | "SATIN";
  undertone?: "WARM" | "NEUTRAL" | "COOL" | "PEACH" | "RED_NEUTRAL";
  normalizedDepth?: number;
  intensity?: number;
  toneDepth?: number;
}): ShadeWithProduct {
  return {
    id: input.id,
    name: input.shadeName,
    displayName: input.shadeName,
    normalizedDepth: input.normalizedDepth ?? 6,
    depthBand: null,
    undertone: input.undertone ?? "NEUTRAL",
    hexApprox: "#9f5a63",
    colorFamily: input.colorFamily,
    intensity: input.intensity ?? 7,
    oxidizesSlightly: null,
    sourceNote: null,
    isExactRetailShadeName: true,
    concealerUseCase: null,
    brighteningOffset: null,
    isCorrectorLike: null,
    shadeMetadata: {
      domain: "lipstick",
      toneDepth: input.toneDepth ?? 6,
      undertoneBias: input.undertone ?? "NEUTRAL"
    },
    notes: null,
    isDiscontinued: false,
    product: {
      id: input.productId,
      name: input.productName,
      slug: input.productName.toLowerCase().replace(/\s+/g, "-"),
      category: "LIPSTICK",
      finish: input.finish,
      coverage: "FULL",
      skinTypeTags: ["NORMAL"],
      formulaNotes: null,
      brand: {
        id: input.brandId,
        name: input.brandName,
        slug: input.brandName.toLowerCase().replace(/\s+/g, "-"),
        availableInIndia: true
      }
    },
    listings: []
  };
}

describe("lipstick recommendation behavior", () => {
  it("returns target shades that belong to target products", () => {
    const source = lipstickShade({
      id: "source",
      productId: "mac-product",
      brandId: "mac",
      brandName: "MAC",
      productName: "MACximal Matte Mini Lipstick",
      shadeName: "Ruby Woo",
      colorFamily: "BLUE_RED",
      undertone: "COOL",
      finish: "MATTE",
      toneDepth: 7
    });
    const target = lipstickShade({
      id: "target",
      productId: "charlotte-product",
      brandId: "ct",
      brandName: "Charlotte Tilbury",
      productName: "Matte Revolution",
      shadeName: "Red Carpet Red",
      colorFamily: "BLUE_RED",
      undertone: "COOL",
      finish: "MATTE",
      toneDepth: 7
    });

    const ranked = rankAlternatives(source, [target]);
    expect(ranked).toHaveLength(1);
    expect(ranked[0].targetShadeId).toBe("target");
    expect(ranked[0].targetProductId).toBe("charlotte-product");
    expect(ranked[0].targetShadeDisplayName).toBe("Red Carpet Red");
  });

  it("keeps color-family match ahead of finish-only match", () => {
    const source = lipstickShade({
      id: "source",
      productId: "fenty-product",
      brandId: "fenty",
      brandName: "Fenty Beauty",
      productName: "Gloss Bomb Stix High-Shine Gloss Stick",
      shadeName: "Hot Chocolit",
      colorFamily: "CHOCOLATE_BROWN",
      undertone: "WARM",
      finish: "RADIANT",
      toneDepth: 8
    });

    const sameFamilyDifferentFinish = lipstickShade({
      id: "target-a",
      productId: "nykaa-product",
      brandId: "nykaa",
      brandName: "Nykaa",
      productName: "Matte to Last No Transfer Long Lasting Lipstick",
      shadeName: "Hot Cocoa",
      colorFamily: "CHOCOLATE_BROWN",
      undertone: "WARM",
      finish: "MATTE",
      toneDepth: 8
    });

    const wrongFamilySameFinish = lipstickShade({
      id: "target-b",
      productId: "maybelline-product",
      brandId: "maybelline",
      brandName: "Maybelline",
      productName: "Superstay Vinyl Ink Liquid Lipstick",
      shadeName: "Red Hot",
      colorFamily: "TRUE_RED",
      undertone: "RED_NEUTRAL",
      finish: "RADIANT",
      toneDepth: 7
    });

    const sameFamilyScore = scoreShadePair(source, sameFamilyDifferentFinish);
    const differentFamilyScore = scoreShadePair(source, wrongFamilySameFinish);

    expect(sameFamilyScore.score).toBeGreaterThan(differentFamilyScore.score);
  });

  it("explanations reference lipstick color relationship", () => {
    const source = lipstickShade({
      id: "source",
      productId: "ct-product",
      brandId: "ct",
      brandName: "Charlotte Tilbury",
      productName: "Matte Revolution",
      shadeName: "Pillow Talk Medium",
      colorFamily: "ROSY_NUDE",
      finish: "MATTE",
      undertone: "PEACH",
      toneDepth: 5
    });
    const target = lipstickShade({
      id: "target",
      productId: "kay-product",
      brandId: "kay",
      brandName: "Kay Beauty",
      productName: "Hydra Creme Lipstick",
      shadeName: "Grace",
      colorFamily: "ROSY_NUDE",
      finish: "SATIN",
      undertone: "PEACH",
      toneDepth: 5
    });

    const score = scoreShadePair(source, target).score;
    const explanation = generateExplanation(
      source,
      target,
      score
    ).toLowerCase();

    expect(explanation).toMatch(/rosy nude|finish|alternative|lipstick/);
  });
});
