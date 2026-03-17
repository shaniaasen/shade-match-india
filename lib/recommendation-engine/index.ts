import {
  CONFIDENCE_LABELS,
  COVERAGE_ORDER,
  SKIN_TYPE_PRIORITY,
  UNDERTONE_SIMILARITY
} from "@/lib/constants/match";
import { COMPLEXION_CATEGORIES } from "@/lib/constants/categories";
import {
  ConcealerUseCase,
  ConfidenceLabel,
  RecommendationResult,
  ShadeWithProduct,
  SkinTypeTag,
  Undertone
} from "@/types/domain";
import { lipstickColorFamilyLabel } from "@/lib/lipstick/normalization";

export interface ScoreBreakdown {
  depthScore: number;
  undertoneScore: number;
  finishScore: number;
  coverageScore: number;
  skinTypeScore: number;
}

function normalizeDepthSimilarity(
  sourceDepth: number,
  targetDepth: number
): number {
  const diff = Math.abs(sourceDepth - targetDepth);
  return Math.max(0, 1 - diff / 10);
}

function normalizeCoverageSimilarity(source: string, target: string): number {
  const sourceIndex = COVERAGE_ORDER.indexOf(
    source as (typeof COVERAGE_ORDER)[number]
  );
  const targetIndex = COVERAGE_ORDER.indexOf(
    target as (typeof COVERAGE_ORDER)[number]
  );

  if (sourceIndex < 0 || targetIndex < 0) return 0.5;
  const diff = Math.abs(sourceIndex - targetIndex);
  return Math.max(0, 1 - diff / (COVERAGE_ORDER.length - 1));
}

function skinTypeOverlap(source: SkinTypeTag[], target: SkinTypeTag[]): number {
  if (source.length === 0 || target.length === 0) return 0.5;
  const overlap = source.filter((type) => target.includes(type));
  return overlap.length / Math.max(source.length, target.length);
}

function concealerUseCaseSimilarity(
  source: ConcealerUseCase,
  target: ConcealerUseCase
): number {
  if (source === target) return 1;
  if (source === "SKIN_MATCH" && target === "BRIGHTENING") return 0.78;
  if (source === "BRIGHTENING" && target === "SKIN_MATCH") return 0.72;
  if (source === "HIGHLIGHTING" && target === "BRIGHTENING") return 0.85;
  if (source === "BRIGHTENING" && target === "HIGHLIGHTING") return 0.84;
  if (source === "CORRECTING" || target === "CORRECTING") return 0.2;
  return 0.55;
}

function effectiveConcealerDepth(
  shade: ShadeWithProduct,
  intendedUseCase: ConcealerUseCase
): number {
  if (intendedUseCase === "BRIGHTENING" || intendedUseCase === "HIGHLIGHTING") {
    return Math.max(1, shade.normalizedDepth - (shade.brighteningOffset ?? 0));
  }
  return shade.normalizedDepth;
}

function undertoneSimilarity(source: Undertone, target: Undertone): number {
  return UNDERTONE_SIMILARITY[source]?.[target] ?? 0.35;
}

function deriveNoteTag(
  score: number,
  listingPrice: number | null,
  formulaNotes: string | null
): string {
  if (listingPrice !== null && listingPrice <= 700) return "Affordable";
  if (listingPrice !== null && listingPrice >= 2000) return "Premium";

  const notes = (formulaNotes ?? "").toLowerCase();
  if (notes.includes("hydrate") || notes.includes("dewy")) return "Hydrating";
  if (notes.includes("sensitive") || notes.includes("fragrance-free"))
    return "Sensitive-skin friendly";

  if (score >= 80) return "Top match";
  return "Worth trying";
}

function colorFamilySimilarity(
  sourceFamily: string | null,
  targetFamily: string | null
): number {
  if (!sourceFamily || !targetFamily) return 0.45;
  if (sourceFamily === targetFamily) return 1;

  const warmFamily = new Set(["NUDE", "PEACH", "CORAL", "TERRACOTTA", "BROWN"]);
  const coolFamily = new Set(["ROSE", "MAUVE", "PLUM", "BERRY", "RED"]);

  if (
    (warmFamily.has(sourceFamily) && warmFamily.has(targetFamily)) ||
    (coolFamily.has(sourceFamily) && coolFamily.has(targetFamily))
  ) {
    return 0.72;
  }

  return 0.35;
}

function lipstickFamilySimilarity(
  sourceFamily: string | null,
  targetFamily: string | null
): number {
  if (!sourceFamily || !targetFamily) return 0.4;
  if (sourceFamily === targetFamily) return 1;

  const nude = new Set(["NUDE", "BEIGE_NUDE", "PEACH_NUDE", "ROSY_NUDE"]);
  const pink = new Set(["PINK", "ROSE", "MAUVE", "FUCHSIA"]);
  const red = new Set(["TRUE_RED", "BLUE_RED", "BRICK_RED", "ORANGE_RED"]);
  const deep = new Set(["BERRY", "WINE", "PLUM"]);
  const brown = new Set(["BROWN", "CHOCOLATE_BROWN"]);

  const groups = [nude, pink, red, deep, brown];
  for (const group of groups) {
    if (group.has(sourceFamily) && group.has(targetFamily)) return 0.84;
  }

  if (
    (red.has(sourceFamily) && deep.has(targetFamily)) ||
    (deep.has(sourceFamily) && red.has(targetFamily))
  ) {
    return 0.67;
  }

  if (
    (nude.has(sourceFamily) && brown.has(targetFamily)) ||
    (brown.has(sourceFamily) && nude.has(targetFamily))
  ) {
    return 0.62;
  }

  if (sourceFamily === "CLEAR" || targetFamily === "CLEAR") {
    return sourceFamily === targetFamily ? 1 : 0.2;
  }

  return 0.3;
}

function lipstickToneDepth(shade: ShadeWithProduct): number {
  const value = shade.shadeMetadata?.toneDepth;
  if (typeof value === "number") return value;
  return Math.max(2, Math.min(9, Math.round(shade.normalizedDepth)));
}

function lipstickUndertoneBias(shade: ShadeWithProduct): Undertone {
  const value = shade.shadeMetadata?.undertoneBias;
  if (typeof value === "string") return value as Undertone;
  return shade.undertone;
}

function lipstickFinishSimilarity(source: string, target: string): number {
  if (source === target) return 1;
  const glossy = new Set(["RADIANT", "SATIN"]);
  if (glossy.has(source) && glossy.has(target)) return 0.83;
  if (
    (source === "MATTE" || source === "SOFT_MATTE") &&
    (target === "MATTE" || target === "SOFT_MATTE")
  ) {
    return 0.86;
  }
  return 0.58;
}

function normalizeIntensitySimilarity(
  sourceIntensity: number | null,
  targetIntensity: number | null
): number {
  if (sourceIntensity === null || targetIntensity === null) return 0.5;
  const diff = Math.abs(sourceIntensity - targetIntensity);
  return Math.max(0, 1 - diff / 10);
}

export function scoreShadePair(
  source: ShadeWithProduct,
  target: ShadeWithProduct
): { score: number; breakdown: ScoreBreakdown } {
  if (source.product.category === "CONCEALER") {
    const sourceUseCase = source.concealerUseCase ?? "SKIN_MATCH";
    const targetUseCase = target.concealerUseCase ?? "SKIN_MATCH";
    const sourceCorrector = source.isCorrectorLike === true;
    const targetCorrector = target.isCorrectorLike === true;

    if (sourceCorrector && !targetCorrector) {
      return {
        score: 18,
        breakdown: {
          depthScore: 20,
          undertoneScore: 25,
          finishScore: 60,
          coverageScore: 55,
          skinTypeScore: 50
        }
      };
    }

    if (!sourceCorrector && targetCorrector) {
      return {
        score: 24,
        breakdown: {
          depthScore: 25,
          undertoneScore: 30,
          finishScore: 60,
          coverageScore: 55,
          skinTypeScore: 50
        }
      };
    }

    const adjustedTargetDepth = effectiveConcealerDepth(target, sourceUseCase);
    const depth = normalizeDepthSimilarity(
      source.normalizedDepth,
      adjustedTargetDepth
    );
    const undertone = undertoneSimilarity(source.undertone, target.undertone);
    const finish = source.product.finish === target.product.finish ? 1 : 0.72;
    const coverage = normalizeCoverageSimilarity(
      source.product.coverage,
      target.product.coverage
    );
    const skinType = skinTypeOverlap(
      source.product.skinTypeTags,
      target.product.skinTypeTags
    );
    const useCase = concealerUseCaseSimilarity(sourceUseCase, targetUseCase);

    const weighted =
      depth * 0.33 +
      undertone * 0.24 +
      useCase * 0.18 +
      finish * 0.1 +
      coverage * 0.08 +
      skinType * 0.07;

    return {
      score: Math.round(weighted * 100),
      breakdown: {
        depthScore: Math.round(depth * 100),
        undertoneScore: Math.round(undertone * 100),
        finishScore: Math.round(finish * 100),
        coverageScore: Math.round(coverage * 100),
        skinTypeScore: Math.round(useCase * 100)
      }
    };
  }

  if (source.product.category === "LIPSTICK") {
    const family = lipstickFamilySimilarity(
      source.colorFamily,
      target.colorFamily
    );
    const toneDepth = normalizeIntensitySimilarity(
      lipstickToneDepth(source),
      lipstickToneDepth(target)
    );
    const undertone = undertoneSimilarity(
      lipstickUndertoneBias(source),
      lipstickUndertoneBias(target)
    );
    const finish = lipstickFinishSimilarity(
      source.product.finish,
      target.product.finish
    );
    const intensity = normalizeIntensitySimilarity(
      source.intensity,
      target.intensity
    );

    const weighted =
      family * 0.58 +
      toneDepth * 0.18 +
      undertone * 0.12 +
      finish * 0.08 +
      intensity * 0.04;

    return {
      score: Math.round(weighted * 100),
      breakdown: {
        depthScore: Math.round(toneDepth * 100),
        undertoneScore: Math.round(undertone * 100),
        finishScore: Math.round(finish * 100),
        coverageScore: Math.round(intensity * 100),
        skinTypeScore: Math.round(family * 100)
      }
    };
  }

  const isComplexion = (COMPLEXION_CATEGORIES as readonly string[]).includes(
    source.product.category
  );

  if (!isComplexion) {
    const family = colorFamilySimilarity(
      source.colorFamily,
      target.colorFamily
    );
    const intensity = normalizeIntensitySimilarity(
      source.intensity,
      target.intensity
    );
    const finish = source.product.finish === target.product.finish ? 1 : 0.7;
    const coverage = normalizeCoverageSimilarity(
      source.product.coverage,
      target.product.coverage
    );
    const skinType = 0.5;

    const weighted =
      family * 0.5 + intensity * 0.22 + finish * 0.18 + coverage * 0.1;

    return {
      score: Math.round(weighted * 100),
      breakdown: {
        depthScore: Math.round(intensity * 100),
        undertoneScore: Math.round(family * 100),
        finishScore: Math.round(finish * 100),
        coverageScore: Math.round(coverage * 100),
        skinTypeScore: Math.round(skinType * 100)
      }
    };
  }

  const depth = normalizeDepthSimilarity(
    source.normalizedDepth,
    target.normalizedDepth
  );
  const undertone = undertoneSimilarity(source.undertone, target.undertone);
  const finish = source.product.finish === target.product.finish ? 1 : 0.55;
  const coverage = normalizeCoverageSimilarity(
    source.product.coverage,
    target.product.coverage
  );
  const skinType = skinTypeOverlap(
    source.product.skinTypeTags,
    target.product.skinTypeTags
  );

  const weighted =
    depth * 0.4 +
    undertone * 0.25 +
    finish * 0.12 +
    coverage * 0.1 +
    skinType * 0.13;

  const score = Math.round(weighted * 100);
  return {
    score,
    breakdown: {
      depthScore: Math.round(depth * 100),
      undertoneScore: Math.round(undertone * 100),
      finishScore: Math.round(finish * 100),
      coverageScore: Math.round(coverage * 100),
      skinTypeScore: Math.round(skinType * 100)
    }
  };
}

export function mapConfidenceLabel(score: number): ConfidenceLabel {
  return (
    CONFIDENCE_LABELS.find((bucket) => score >= bucket.minScore)?.label ??
    "USABLE_ALTERNATIVE"
  );
}

export function generateExplanation(
  source: ShadeWithProduct,
  target: ShadeWithProduct,
  score: number
): string {
  if (source.product.category === "CONCEALER") {
    const sourceUseCase = source.concealerUseCase ?? "SKIN_MATCH";
    const targetUseCase = target.concealerUseCase ?? "SKIN_MATCH";
    if (source.isCorrectorLike || sourceUseCase === "CORRECTING") {
      return target.isCorrectorLike
        ? "Closest correction-adjacent concealer with a similar undertone direction."
        : "Closest available option, but your selected shade is correction-adjacent.";
    }

    if (sourceUseCase === "BRIGHTENING" || sourceUseCase === "HIGHLIGHTING") {
      if (targetUseCase === "BRIGHTENING" || targetUseCase === "HIGHLIGHTING") {
        return "A slightly brighter under-eye option with similar undertone balance.";
      }
      return "Close concealer match; slightly less brightening-focused than your selected shade.";
    }

    if (score >= 80) {
      return `Closest spot-conceal match with a similar ${target.undertone.toLowerCase().replace("_", "-")} undertone.`;
    }
    return "Closest medium-depth concealer match with a small undertone or finish tradeoff.";
  }

  if (source.product.category === "LIPSTICK") {
    const familyText = lipstickColorFamilyLabel(target.colorFamily);
    const finishText = target.product.finish.toLowerCase().replace("_", "-");
    const sourceTone = lipstickToneDepth(source);
    const targetTone = lipstickToneDepth(target);
    if (score >= 85) {
      return `Closest ${familyText} alternative in a ${finishText} formula.`;
    }
    if (score >= 70) {
      const toneDelta = Math.abs(sourceTone - targetTone);
      if (toneDelta <= 1) {
        return `Similar ${familyText} depth with a small finish tradeoff.`;
      }
      return `Close ${familyText} option with a slightly different tone depth.`;
    }
    if (score >= 55) {
      return `Usable ${familyText} alternative; swatch first for finish preference.`;
    }
    return `A broader lipstick alternative in the ${familyText} family.`;
  }

  const isComplexion = (COMPLEXION_CATEGORIES as readonly string[]).includes(
    source.product.category
  );

  if (!isComplexion) {
    if (score >= 85) {
      return "Very close color family and intensity with a similar finish.";
    }
    if (score >= 70) {
      return "Close tone family with a small finish or intensity tradeoff.";
    }
    if (score >= 55) {
      return "Usable alternative in a related tone family.";
    }
    return "A broader color-family alternative worth swatching first.";
  }

  const depthDiff = Math.abs(source.normalizedDepth - target.normalizedDepth);
  const undertoneDelta = source.undertone === target.undertone;

  if (score >= 85 && undertoneDelta && depthDiff <= 1) {
    return `Closest match in depth with a ${target.undertone.toLowerCase().replace("_", "-")} undertone.`;
  }

  if (score >= 70) {
    return depthDiff <= 1
      ? `Slightly ${source.undertone === target.undertone ? "more balanced" : "more neutral"} than your current shade, but similar overall depth.`
      : "Good shade family match with minor finish or coverage difference.";
  }

  if (score >= 55) {
    return "Usable tone match with a modest depth or undertone tradeoff.";
  }

  return "Closest practical alternative in this category, patch-test before full wear.";
}

export function rankAlternatives(
  sourceShade: ShadeWithProduct,
  candidates: ShadeWithProduct[]
): RecommendationResult[] {
  return candidates
    .filter((candidate) => candidate.id !== sourceShade.id)
    .filter(
      (candidate) => candidate.product.category === sourceShade.product.category
    )
    .map((candidate) => {
      const { score, breakdown } = scoreShadePair(sourceShade, candidate);
      const confidenceLabel = mapConfidenceLabel(score);
      const explanation = generateExplanation(sourceShade, candidate, score);
      const listing = candidate.listings[0] ?? null;
      const noteTag = deriveNoteTag(
        score,
        listing?.priceSale ?? null,
        candidate.product.formulaNotes ?? null
      );

      return {
        targetShadeId: candidate.id,
        targetProductId: candidate.product.id,
        brand: candidate.product.brand.name,
        product: candidate.product.name,
        targetShadeDisplayName: candidate.displayName,
        category: candidate.product.category,
        confidenceScore: score,
        confidenceLabel,
        explanation,
        finish: candidate.product.finish,
        coverage: candidate.product.coverage,
        skinTypeTags: [...candidate.product.skinTypeTags].sort(
          (a, b) =>
            SKIN_TYPE_PRIORITY.indexOf(a) - SKIN_TYPE_PRIORITY.indexOf(b)
        ),
        undertone: candidate.undertone,
        colorFamily: candidate.colorFamily,
        depthBand: candidate.depthBand,
        swatchHex: candidate.hexApprox,
        normalizedDepth: candidate.normalizedDepth,
        concealerUseCase: candidate.concealerUseCase,
        noteTag,
        listing,
        matchBasis: { ...breakdown } as Record<string, number>
      };
    })
    .sort((a, b) => {
      if (b.confidenceScore !== a.confidenceScore) {
        return b.confidenceScore - a.confidenceScore;
      }

      const aPrice = a.listing?.priceSale ?? Number.MAX_SAFE_INTEGER;
      const bPrice = b.listing?.priceSale ?? Number.MAX_SAFE_INTEGER;
      return aPrice - bPrice;
    });
}
