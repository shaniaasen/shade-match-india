import { describe, expect, it } from "vitest";
import { rankAlternatives } from "@/lib/recommendation-engine";
import { ShadeWithProduct } from "@/types/domain";

function buildConcealerShade(
  id: string,
  productId: string,
  brand: string,
  product: string,
  displayName: string,
  normalizedDepth: number,
  undertone: ShadeWithProduct["undertone"],
  concealerUseCase: ShadeWithProduct["concealerUseCase"],
  isCorrectorLike: boolean | null
): ShadeWithProduct {
  return {
    id,
    name: displayName,
    displayName,
    normalizedDepth,
    depthBand: "MEDIUM",
    undertone,
    hexApprox: null,
    colorFamily: null,
    intensity: null,
    oxidizesSlightly: null,
    sourceNote: null,
    isExactRetailShadeName: true,
    concealerUseCase,
    brighteningOffset: concealerUseCase === "BRIGHTENING" ? 1 : null,
    isCorrectorLike,
    shadeMetadata: null,
    notes: null,
    isDiscontinued: false,
    product: {
      id: productId,
      name: product,
      slug: product.toLowerCase().replace(/\s+/g, "-"),
      category: "CONCEALER",
      finish: "NATURAL",
      coverage: "MEDIUM",
      skinTypeTags: ["COMBINATION", "NORMAL"],
      formulaNotes: null,
      brand: {
        id: `brand-${brand}`,
        name: brand,
        slug: brand.toLowerCase().replace(/\s+/g, "-"),
        availableInIndia: true
      }
    },
    listings: []
  };
}

describe("concealer recommendation behavior", () => {
  it("returns target shades from real candidate records (no fabricated copied labels)", () => {
    const source = buildConcealerShade(
      "source",
      "p-source",
      "Huda Beauty",
      "Faux Filter Concealer",
      "Toasted Almond",
      8,
      "WARM",
      "SKIN_MATCH",
      false
    );

    const candidates = [
      buildConcealerShade(
        "c1",
        "p1",
        "Kay Beauty",
        "Soft Matte Full Coverage Concealer",
        "06N Medium",
        8,
        "NEUTRAL",
        "SKIN_MATCH",
        false
      ),
      buildConcealerShade(
        "c2",
        "p2",
        "Maybelline",
        "Instant Age Rewind Eraser Concealer",
        "Honey",
        8,
        "GOLDEN",
        "SKIN_MATCH",
        false
      )
    ];

    const ranked = rankAlternatives(source, candidates);
    const candidateNames = new Set(
      candidates.map((entry) => entry.displayName)
    );
    const targetProductByShadeId = new Map(
      candidates.map((entry) => [entry.id, entry.product.id])
    );

    expect(ranked).toHaveLength(2);
    for (const item of ranked) {
      expect(candidateNames.has(item.targetShadeDisplayName)).toBe(true);
      expect(item.targetShadeDisplayName).not.toBe("Toasted Almond");
      expect(item.targetProductId).toBe(
        targetProductByShadeId.get(item.targetShadeId)
      );
    }
    expect(ranked[0].targetProductId).toBeDefined();
  });

  it("concealer use-case changes ranking for correction-adjacent shades", () => {
    const sourceCorrecting = buildConcealerShade(
      "source-correct",
      "p-source",
      "Nykaa",
      "Matte To Last Full Coverage Liquid Concealer",
      "09 Orange",
      7,
      "PEACH",
      "CORRECTING",
      true
    );

    const correctingCandidate = buildConcealerShade(
      "corr-target",
      "p-corr",
      "Maybelline",
      "Instant Age Rewind Eraser Concealer",
      "150 Neutralizer",
      6,
      "PEACH",
      "CORRECTING",
      true
    );

    const skinMatchCandidate = buildConcealerShade(
      "skin-target",
      "p-skin",
      "Kay Beauty",
      "Soft Matte Full Coverage Concealer",
      "06N Medium",
      7,
      "NEUTRAL",
      "SKIN_MATCH",
      false
    );

    const ranked = rankAlternatives(sourceCorrecting, [
      skinMatchCandidate,
      correctingCandidate
    ]);

    expect(ranked[0].targetShadeId).toBe("corr-target");
    expect(ranked[0].confidenceScore).toBeGreaterThan(
      ranked[1].confidenceScore
    );
  });
});
