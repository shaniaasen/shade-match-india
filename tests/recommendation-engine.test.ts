import { describe, expect, it } from "vitest";
import {
  generateExplanation,
  mapConfidenceLabel,
  rankAlternatives,
  scoreShadePair
} from "@/lib/recommendation-engine";
import { ShadeWithProduct } from "@/types/domain";

const sourceShade: ShadeWithProduct = {
  id: "source",
  name: "True Tan 04",
  displayName: "True Tan 04",
  normalizedDepth: 8,
  depthBand: "TAN",
  undertone: "WARM",
  hexApprox: null,
  colorFamily: null,
  intensity: null,
  oxidizesSlightly: null,
  sourceNote: null,
  isExactRetailShadeName: true,
  concealerUseCase: null,
  brighteningOffset: null,
  isCorrectorLike: null,
  shadeMetadata: { parser: "nykaa-manual-map" },
  notes: null,
  isDiscontinued: false,
  product: {
    id: "p1",
    name: "SKINgenius Sculpting & Hydrating Dewy Foundation",
    slug: "skingenius-sculpting-hydrating-dewy-foundation",
    category: "FOUNDATION",
    finish: "DEWY",
    coverage: "BUILDABLE",
    skinTypeTags: ["DRY", "COMBINATION", "NORMAL"],
    formulaNotes: "Hydrating",
    brand: {
      id: "b1",
      name: "Nykaa",
      slug: "nykaa",
      availableInIndia: true
    }
  },
  listings: []
};

const closeTarget: ShadeWithProduct = {
  ...sourceShade,
  id: "target-1",
  displayName: "165N Tan",
  undertone: "NEUTRAL",
  product: {
    ...sourceShade.product,
    id: "p2",
    name: "Hydrating Foundation",
    slug: "hydrating-foundation",
    finish: "NATURAL",
    brand: {
      id: "b2",
      name: "Kay Beauty",
      slug: "kay-beauty",
      availableInIndia: true
    }
  }
};

const weakerTarget: ShadeWithProduct = {
  ...sourceShade,
  id: "target-2",
  displayName: "NW43",
  normalizedDepth: 10,
  depthBand: "DEEP",
  undertone: "RED_NEUTRAL",
  product: {
    ...sourceShade.product,
    id: "p3",
    name: "Studio Fix Fluid Mini",
    slug: "studio-fix-fluid-mini",
    finish: "SOFT_MATTE",
    coverage: "FULL",
    brand: {
      id: "b3",
      name: "MAC",
      slug: "mac",
      availableInIndia: true
    }
  }
};

describe("recommendation engine", () => {
  it("scores closer foundation shades higher by depth + undertone", () => {
    const close = scoreShadePair(sourceShade, closeTarget);
    const weaker = scoreShadePair(sourceShade, weakerTarget);

    expect(close.score).toBeGreaterThan(weaker.score);
    expect(close.breakdown.depthScore).toBeGreaterThan(
      weaker.breakdown.depthScore
    );
  });

  it("maps confidence labels with expected thresholds", () => {
    expect(mapConfidenceLabel(90)).toBe("EXCELLENT_MATCH");
    expect(mapConfidenceLabel(75)).toBe("STRONG_MATCH");
    expect(mapConfidenceLabel(58)).toBe("CLOSE_MATCH");
    expect(mapConfidenceLabel(40)).toBe("USABLE_ALTERNATIVE");
  });

  it("foundation explanations reflect shade-comparison logic", () => {
    const text = generateExplanation(
      sourceShade,
      closeTarget,
      82
    ).toLowerCase();
    expect(text).toContain("depth");
    expect(text.includes("neutral") || text.includes("undertone")).toBe(true);
  });

  it("returns target shade bound to the target product", () => {
    const ranked = rankAlternatives(sourceShade, [
      sourceShade,
      weakerTarget,
      closeTarget
    ]);

    expect(ranked[0].targetShadeId).toBe("target-1");
    expect(ranked[0].targetProductId).toBe("p2");
    expect(ranked[0].targetShadeDisplayName).toBe("165N Tan");
  });

  it("can surface Nykaa and L'Oreal cushion shades as viable foundation targets", () => {
    const nykaaAllDay: ShadeWithProduct = {
      ...sourceShade,
      id: "target-nykaa-all-day",
      displayName: "Tan Caramel 09",
      normalizedDepth: 9,
      undertone: "WARM",
      product: {
        ...sourceShade.product,
        id: "p-nykaa-all-day",
        name: "All Day Matte Long Wear Liquid Foundation",
        slug: "all-day-matte-long-wear-liquid-foundation",
        finish: "MATTE",
        brand: {
          id: "b-nykaa",
          name: "Nykaa",
          slug: "nykaa",
          availableInIndia: true
        }
      }
    };

    const lorealCushion: ShadeWithProduct = {
      ...sourceShade,
      id: "target-loreal-cushion",
      displayName: "G7 Honey Amber",
      normalizedDepth: 9,
      undertone: "GOLDEN",
      product: {
        ...sourceShade.product,
        id: "p-loreal-cushion",
        name: "Infallible Cushion Foundation, 24H Flawless Coverage",
        slug: "infallible-cushion-foundation-24h-flawless-coverage",
        finish: "RADIANT",
        brand: {
          id: "b-loreal",
          name: "L'Oreal Paris",
          slug: "loreal-paris",
          availableInIndia: true
        }
      }
    };

    const farShade: ShadeWithProduct = {
      ...sourceShade,
      id: "target-far",
      displayName: "N2 Vanilla",
      normalizedDepth: 3,
      undertone: "NEUTRAL",
      product: {
        ...sourceShade.product,
        id: "p-far",
        name: "Infallible Cushion Foundation, 24H Flawless Coverage",
        slug: "infallible-cushion-foundation-24h-flawless-coverage",
        brand: {
          id: "b-far",
          name: "L'Oreal Paris",
          slug: "loreal-paris",
          availableInIndia: true
        }
      }
    };

    const ranked = rankAlternatives(sourceShade, [
      farShade,
      nykaaAllDay,
      lorealCushion
    ]);
    const topTwo = ranked
      .slice(0, 2)
      .map((item) => item.targetShadeDisplayName);

    expect(topTwo).toEqual(
      expect.arrayContaining(["Tan Caramel 09", "G7 Honey Amber"])
    );
    expect(ranked[0].confidenceScore).toBeGreaterThan(
      ranked[2].confidenceScore
    );
  });
});
