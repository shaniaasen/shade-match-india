import {
  ConfidenceLabel,
  CoverageType,
  FinishType,
  SkinTypeTag,
  Undertone
} from "@/types/domain";

export const UNDERTONE_SIMILARITY: Record<
  Undertone,
  Partial<Record<Undertone, number>>
> = {
  WARM: {
    WARM: 1,
    GOLDEN: 0.9,
    PEACH: 0.65,
    NEUTRAL: 0.7,
    OLIVE: 0.55,
    RED_NEUTRAL: 0.6,
    COOL: 0.35
  },
  NEUTRAL: {
    NEUTRAL: 1,
    WARM: 0.7,
    COOL: 0.7,
    OLIVE: 0.65,
    GOLDEN: 0.6,
    PEACH: 0.6,
    RED_NEUTRAL: 0.65
  },
  COOL: {
    COOL: 1,
    NEUTRAL: 0.7,
    RED_NEUTRAL: 0.75,
    PEACH: 0.7,
    WARM: 0.35,
    OLIVE: 0.45,
    GOLDEN: 0.35
  },
  OLIVE: {
    OLIVE: 1,
    NEUTRAL: 0.65,
    WARM: 0.55,
    GOLDEN: 0.7,
    COOL: 0.45,
    PEACH: 0.4,
    RED_NEUTRAL: 0.4
  },
  GOLDEN: {
    GOLDEN: 1,
    WARM: 0.9,
    OLIVE: 0.7,
    NEUTRAL: 0.6,
    PEACH: 0.6,
    RED_NEUTRAL: 0.45,
    COOL: 0.35
  },
  PEACH: {
    PEACH: 1,
    WARM: 0.65,
    NEUTRAL: 0.6,
    COOL: 0.7,
    RED_NEUTRAL: 0.75,
    GOLDEN: 0.6,
    OLIVE: 0.4
  },
  RED_NEUTRAL: {
    RED_NEUTRAL: 1,
    COOL: 0.75,
    PEACH: 0.75,
    NEUTRAL: 0.65,
    WARM: 0.6,
    GOLDEN: 0.45,
    OLIVE: 0.4
  }
};

export const FINISH_WEIGHT: Record<FinishType, number> = {
  DEWY: 1,
  MATTE: 1,
  NATURAL: 1,
  RADIANT: 1,
  SOFT_MATTE: 1,
  SATIN: 1
};

export const COVERAGE_ORDER: CoverageType[] = [
  "LIGHT",
  "MEDIUM",
  "BUILDABLE",
  "FULL"
];

export const CONFIDENCE_LABELS: Array<{
  minScore: number;
  label: ConfidenceLabel;
}> = [
  { minScore: 85, label: "EXCELLENT_MATCH" },
  { minScore: 70, label: "STRONG_MATCH" },
  { minScore: 55, label: "CLOSE_MATCH" },
  { minScore: 0, label: "USABLE_ALTERNATIVE" }
];

export const CONFIDENCE_LABEL_TEXT: Record<ConfidenceLabel, string> = {
  EXCELLENT_MATCH: "Excellent Match",
  STRONG_MATCH: "Strong Match",
  CLOSE_MATCH: "Close Match",
  USABLE_ALTERNATIVE: "Usable Alternative"
};

export const SKIN_TYPE_PRIORITY: SkinTypeTag[] = [
  "COMBINATION",
  "DRY",
  "OILY",
  "NORMAL",
  "SENSITIVE"
];
