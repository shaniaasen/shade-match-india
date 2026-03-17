import { CatalogSourceRetailer, Category } from "@prisma/client";
import {
  getBrandSourcePriority,
  sourceRankForBrand
} from "@/lib/ingestion/source-priority";

export type MergeCandidate = {
  id: string;
  brandSlug: string;
  duplicateShadeKey: string;
  sourceRetailer: CatalogSourceRetailer;
  sourceConfidence: number;
  scrapedAt: Date;
  hasSourceUrl: boolean;
  hasProductName: boolean;
  hasShadeName: boolean;
  hasCategory: boolean;
  hasPrice: boolean;
  hasImage: boolean;
};

export type MergeWinnerResult = {
  winner: MergeCandidate;
  usedPrimarySource: boolean;
  reason: string;
  orderedCandidates: MergeCandidate[];
};

function completenessScore(candidate: MergeCandidate): number {
  let score = 0;
  if (candidate.hasSourceUrl) score += 2;
  if (candidate.hasProductName) score += 2;
  if (candidate.hasShadeName) score += 2;
  if (candidate.hasCategory) score += 2;
  if (candidate.hasPrice) score += 2;
  if (candidate.hasImage) score += 1;
  return score;
}

function promotionReady(candidate: MergeCandidate): boolean {
  return (
    candidate.hasSourceUrl &&
    candidate.hasProductName &&
    candidate.hasShadeName &&
    candidate.hasCategory &&
    candidate.hasPrice
  );
}

function byPriorityAndQuality(
  brandSlug: string,
  category: Category | null,
  candidates: MergeCandidate[]
) {
  return [...candidates].sort((a, b) => {
    const rankDelta =
      sourceRankForBrand(brandSlug, a.sourceRetailer, category) -
      sourceRankForBrand(brandSlug, b.sourceRetailer, category);
    if (rankDelta !== 0) return rankDelta;

    const qualityDelta = completenessScore(b) - completenessScore(a);
    if (qualityDelta !== 0) return qualityDelta;

    const confidenceDelta = b.sourceConfidence - a.sourceConfidence;
    if (confidenceDelta !== 0) return confidenceDelta;

    return b.scrapedAt.getTime() - a.scrapedAt.getTime();
  });
}

function byBestReady(
  brandSlug: string,
  category: Category | null,
  candidates: MergeCandidate[]
) {
  return [...candidates].sort((a, b) => {
    const qualityDelta = completenessScore(b) - completenessScore(a);
    if (qualityDelta !== 0) return qualityDelta;

    const confidenceDelta = b.sourceConfidence - a.sourceConfidence;
    if (confidenceDelta !== 0) return confidenceDelta;

    const rankDelta =
      sourceRankForBrand(brandSlug, a.sourceRetailer, category) -
      sourceRankForBrand(brandSlug, b.sourceRetailer, category);
    if (rankDelta !== 0) return rankDelta;

    return b.scrapedAt.getTime() - a.scrapedAt.getTime();
  });
}

export function selectMergeWinner(
  brandSlug: string,
  candidates: MergeCandidate[],
  category: Category | null = null
): MergeWinnerResult {
  if (candidates.length === 0) {
    throw new Error("No candidates to merge");
  }

  const ordered = byPriorityAndQuality(brandSlug, category, candidates);
  const rule = getBrandSourcePriority(brandSlug, category);
  const primary = ordered.find(
    (candidate) => candidate.sourceRetailer === rule.primary
  );

  if (primary && promotionReady(primary)) {
    return {
      winner: primary,
      usedPrimarySource: true,
      reason: `Primary source ${rule.primary} selected`,
      orderedCandidates: ordered
    };
  }

  const readyCandidates = ordered.filter((candidate) =>
    promotionReady(candidate)
  );
  if (readyCandidates.length > 0) {
    const fallback = byBestReady(brandSlug, category, readyCandidates)[0];
    return {
      winner: fallback,
      usedPrimarySource: fallback.sourceRetailer === rule.primary,
      reason: `Primary source missing required fields; selected best ready fallback ${fallback.sourceRetailer}`,
      orderedCandidates: ordered
    };
  }

  return {
    winner: ordered[0],
    usedPrimarySource: ordered[0].sourceRetailer === rule.primary,
    reason:
      "No fully ready records; selected highest-confidence candidate for manual follow-up",
    orderedCandidates: ordered
  };
}
