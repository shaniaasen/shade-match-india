import { ConcealerUseCase, Undertone } from "@prisma/client";
import { getDepthBand } from "@/lib/foundation/normalization";

export interface ConcealerNormalizationInput {
  brandSlug: string;
  productSlug: string;
  shadeName: string;
  explicitCode?: string;
  manualDepth?: number;
  manualUndertone?: Undertone;
  concealerUseCase?: ConcealerUseCase;
  brighteningOffset?: number;
  isCorrectorLike?: boolean;
  sourceNote?: string;
}

export interface ConcealerNormalizationOutput {
  code: string | null;
  depthNumber: number;
  depthBand: ReturnType<typeof getDepthBand>;
  undertone: Undertone;
  concealerUseCase: ConcealerUseCase;
  brighteningOffset: number | null;
  isCorrectorLike: boolean;
  sourceNote: string | null;
  metadata: Record<string, string | number | boolean>;
}

const UNDERTONE_BY_LETTER: Record<string, Undertone> = {
  N: "NEUTRAL",
  W: "WARM",
  Y: "GOLDEN",
  G: "GOLDEN",
  C: "COOL",
  P: "PEACH",
  R: "RED_NEUTRAL",
  O: "OLIVE"
};

const MAC_PREFIX: Record<string, Undertone> = {
  NC: "GOLDEN",
  NW: "RED_NEUTRAL",
  N: "NEUTRAL",
  C: "COOL"
};

function clampDepth(value: number): number {
  return Math.max(1, Math.min(12, Math.round(value)));
}

function numericToDepth(
  numericCode: number,
  min: number,
  max: number,
  fallback = 6
): number {
  if (max <= min) return fallback;
  const ratio = (numericCode - min) / (max - min);
  return clampDepth(1 + ratio * 11);
}

function parseNumericAndLetter(
  code: string
): { numberPart: number; letterPart: string | null } | null {
  const match = code.match(/(\d{1,3}(?:\.\d)?)([A-Z])?/i);
  if (!match) return null;

  return {
    numberPart: Number(match[1]),
    letterPart: match[2]?.toUpperCase() ?? null
  };
}

function inferUndertoneFromName(shadeName: string): Undertone {
  const value = shadeName.toLowerCase();
  if (value.includes("yellow") || value.includes("gold")) return "GOLDEN";
  if (value.includes("orange") || value.includes("peach")) return "PEACH";
  if (value.includes("neutral")) return "NEUTRAL";
  if (value.includes("warm") || value.includes("honey")) return "WARM";
  if (value.includes("olive")) return "OLIVE";
  return "NEUTRAL";
}

function inferCorrectionLikeIntent(shadeName: string): {
  isCorrectorLike: boolean;
  useCase: ConcealerUseCase | null;
} {
  const value = shadeName.toLowerCase();
  const correctionTokens = [
    "neutralizer",
    "correct",
    "orange",
    "yellow",
    "peach",
    "pink"
  ];
  const correctionLike = correctionTokens.some((token) =>
    value.includes(token)
  );
  if (!correctionLike) {
    return { isCorrectorLike: false, useCase: null };
  }
  return { isCorrectorLike: true, useCase: "CORRECTING" };
}

export function normalizeConcealerShade(
  input: ConcealerNormalizationInput
): ConcealerNormalizationOutput {
  const baseCode = (
    input.explicitCode ??
    input.shadeName.match(
      /[A-Z]{1,2}\d{1,3}(?:\.\d)?|\d{1,3}(?:\.\d)?[A-Z]?/i
    )?.[0] ??
    ""
  ).toUpperCase();

  let depth = input.manualDepth ?? 6;
  let undertone =
    input.manualUndertone ?? inferUndertoneFromName(input.shadeName);
  let useCase = input.concealerUseCase ?? "SKIN_MATCH";
  let brighteningOffset = input.brighteningOffset ?? null;
  let isCorrectorLike = input.isCorrectorLike ?? false;

  const metadata: Record<string, string | number | boolean> = {
    parser: "concealer-fallback"
  };
  const inferredIntent = inferCorrectionLikeIntent(input.shadeName);
  if (inferredIntent.isCorrectorLike) {
    isCorrectorLike = true;
    useCase = inferredIntent.useCase ?? useCase;
    metadata.inferredCorrectorLike = true;
  }

  if (input.brandSlug === "mac") {
    const match = baseCode.match(/(NC|NW|N|C)(\d{1,2}(?:\.\d)?)/i);
    if (match) {
      const prefix = match[1].toUpperCase();
      const numberPart = Number(match[2]);
      depth = numericToDepth(numberPart, 10, 50, depth);
      undertone = MAC_PREFIX[prefix] ?? undertone;
      metadata.parser = "concealer-mac-prefix";
      metadata.prefix = prefix;
      metadata.numericCode = numberPart;
    }
  } else if (input.brandSlug === "kay-beauty" || input.brandSlug === "mars") {
    const parsed = parseNumericAndLetter(baseCode);
    if (parsed) {
      depth = numericToDepth(parsed.numberPart, 1, 190, depth);
      if (parsed.letterPart && UNDERTONE_BY_LETTER[parsed.letterPart]) {
        undertone = UNDERTONE_BY_LETTER[parsed.letterPart];
      }
      metadata.parser = `concealer-${input.brandSlug}-numeric-letter`;
      metadata.numericCode = parsed.numberPart;
      if (parsed.letterPart) metadata.letterCode = parsed.letterPart;
    }
  } else if (input.brandSlug === "fenty-beauty") {
    const parsed = parseNumericAndLetter(baseCode);
    if (parsed) {
      depth = numericToDepth(parsed.numberPart, 100, 490, depth);
      if (parsed.letterPart && UNDERTONE_BY_LETTER[parsed.letterPart]) {
        undertone = UNDERTONE_BY_LETTER[parsed.letterPart];
      }
      metadata.parser = "concealer-fenty-numeric";
      metadata.numericCode = parsed.numberPart;
      if (parsed.letterPart) metadata.letterCode = parsed.letterPart;
    }
  } else if (input.brandSlug === "rare-beauty") {
    const parsed = parseNumericAndLetter(baseCode);
    if (parsed) {
      depth = numericToDepth(parsed.numberPart, 100, 570, depth);
      if (parsed.letterPart && UNDERTONE_BY_LETTER[parsed.letterPart]) {
        undertone = UNDERTONE_BY_LETTER[parsed.letterPart];
      }
      useCase = "BRIGHTENING";
      brighteningOffset = brighteningOffset ?? 1;
      metadata.parser = "concealer-rare-numeric";
      metadata.numericCode = parsed.numberPart;
      if (parsed.letterPart) metadata.letterCode = parsed.letterPart;
    }
  } else if (input.brandSlug === "loreal-paris") {
    const parsed = parseNumericAndLetter(baseCode);
    if (parsed) {
      depth = numericToDepth(parsed.numberPart, 300, 520, depth);
      metadata.parser = "concealer-loreal-numeric";
      metadata.numericCode = parsed.numberPart;
    }
  } else if (input.brandSlug === "huda-beauty") {
    metadata.parser = "concealer-huda-manual";
  } else if (input.brandSlug === "nykaa" || input.brandSlug === "maybelline") {
    metadata.parser = `concealer-${input.brandSlug}-manual`;
  }

  if (typeof input.manualDepth === "number") {
    depth = input.manualDepth;
    metadata.manualDepthOverride = true;
  }
  if (input.manualUndertone) {
    undertone = input.manualUndertone;
    metadata.manualUndertoneOverride = true;
  }
  if (input.concealerUseCase) {
    useCase = input.concealerUseCase;
    metadata.manualUseCaseOverride = true;
  }
  if (typeof input.brighteningOffset === "number") {
    brighteningOffset = input.brighteningOffset;
    metadata.manualBrighteningOffsetOverride = true;
  }
  if (typeof input.isCorrectorLike === "boolean") {
    isCorrectorLike = input.isCorrectorLike;
    metadata.manualCorrectorFlagOverride = true;
  }

  return {
    code: baseCode || null,
    depthNumber: clampDepth(depth),
    depthBand: getDepthBand(depth),
    undertone,
    concealerUseCase: useCase,
    brighteningOffset,
    isCorrectorLike,
    sourceNote: input.sourceNote ?? null,
    metadata
  };
}
