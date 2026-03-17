import { DepthBand, Undertone } from "@prisma/client";

export interface FoundationNormalizationInput {
  brandSlug: string;
  productSlug: string;
  shadeName: string;
  explicitCode?: string;
  manualDepth?: number;
  manualUndertone?: Undertone;
  oxidizesSlightly?: boolean;
  sourceNote?: string;
}

export interface FoundationNormalizationOutput {
  code: string | null;
  depthNumber: number;
  depthBand: DepthBand;
  undertone: Undertone;
  oxidizesSlightly: boolean | null;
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
  B: "COOL",
  O: "OLIVE"
};

const MAC_UNDERTONE_PREFIX: Record<string, Undertone> = {
  NC: "GOLDEN",
  NW: "RED_NEUTRAL",
  N: "NEUTRAL",
  C: "COOL"
};

const NYKAA_MANUAL: Record<string, { depth: number; undertone: Undertone }> = {
  "Pure Ivory 01": { depth: 2, undertone: "NEUTRAL" },
  "Almond Beige 02": { depth: 4, undertone: "WARM" },
  "Warm Sand 03": { depth: 6, undertone: "GOLDEN" },
  "True Tan 04": { depth: 8, undertone: "WARM" },
  "Golden Honey 05": { depth: 9, undertone: "GOLDEN" },
  "Caramel Glow 06": { depth: 9, undertone: "WARM" },
  "Spice Tan 07": { depth: 10, undertone: "GOLDEN" },
  "Toasted Almond 08": { depth: 10, undertone: "NEUTRAL" },
  "Cocoa Truffle 09": { depth: 11, undertone: "WARM" },
  "Rich Espresso 10": { depth: 12, undertone: "RED_NEUTRAL" },
  "Cashew 03": { depth: 5, undertone: "NEUTRAL" },
  "Vanilla 02": { depth: 4, undertone: "NEUTRAL" },
  "Petal 04": { depth: 6, undertone: "PEACH" },
  "Biscuit 05": { depth: 7, undertone: "WARM" },
  "Nutmeg 09": { depth: 9, undertone: "WARM" },
  "Maple 10": { depth: 10, undertone: "NEUTRAL" },
  "Hazelnut 12": { depth: 10, undertone: "WARM" },
  "Honey 13": { depth: 11, undertone: "GOLDEN" },
  "Coffee 14": { depth: 11, undertone: "RED_NEUTRAL" },
  "Chestnut 15": { depth: 12, undertone: "RED_NEUTRAL" },
  "Ivory 01": { depth: 3, undertone: "NEUTRAL" },
  "Beige 06": { depth: 7, undertone: "NEUTRAL" },
  "Sand 07": { depth: 8, undertone: "WARM" },
  "Olive 08": { depth: 8, undertone: "OLIVE" },
  "Mocha 11": { depth: 10, undertone: "NEUTRAL" }
};

export function getDepthBand(depthNumber: number): DepthBand {
  if (depthNumber <= 2) return "VERY_LIGHT";
  if (depthNumber <= 4) return "LIGHT";
  if (depthNumber <= 5) return "LIGHT_MEDIUM";
  if (depthNumber <= 7) return "MEDIUM";
  if (depthNumber <= 9) return "TAN";
  if (depthNumber <= 11) return "DEEP";
  return "RICH_DEEP";
}

function clampDepth(value: number): number {
  return Math.max(1, Math.min(12, Math.round(value)));
}

function numericToDepth(numericCode: number, min: number, max: number): number {
  if (max <= min) return 6;
  const ratio = (numericCode - min) / (max - min);
  return clampDepth(1 + ratio * 11);
}

function parseNumericAndLetter(
  code: string
): { numberPart: number; letterPart: string | null } | null {
  const match = code.match(/(\d{1,3})([A-Z])?/i);
  if (!match) return null;

  return {
    numberPart: Number(match[1]),
    letterPart: match[2]?.toUpperCase() ?? null
  };
}

function inferUndertone(shadeName: string): Undertone {
  const value = shadeName.toLowerCase();
  if (value.includes("gold")) return "GOLDEN";
  if (value.includes("warm")) return "WARM";
  if (value.includes("cool")) return "COOL";
  if (value.includes("olive")) return "OLIVE";
  if (value.includes("peach")) return "PEACH";
  if (value.includes("red")) return "RED_NEUTRAL";
  return "NEUTRAL";
}

export function normalizeFoundationShade(
  input: FoundationNormalizationInput
): FoundationNormalizationOutput {
  const baseCode = (
    input.explicitCode ??
    input.shadeName.match(/[A-Z]{1,2}\d{1,3}|\d{1,3}[A-Z]?/i)?.[0] ??
    ""
  ).toUpperCase();
  let depth = input.manualDepth ?? 6;
  let undertone = input.manualUndertone ?? inferUndertone(input.shadeName);
  const metadata: Record<string, string | number | boolean> = {
    parser: "fallback"
  };

  if (input.brandSlug === "fenty-beauty") {
    const parsed = parseNumericAndLetter(baseCode);
    if (parsed) {
      depth = numericToDepth(parsed.numberPart, 100, 498);
      undertone = input.manualUndertone ?? inferUndertone(input.shadeName);
      metadata.parser = "fenty-numeric";
      metadata.numericCode = parsed.numberPart;
    }
  } else if (input.brandSlug === "huda-beauty") {
    const parsed = parseNumericAndLetter(baseCode);
    if (parsed) {
      depth = numericToDepth(parsed.numberPart, 100, 600);
      if (parsed.letterPart && UNDERTONE_BY_LETTER[parsed.letterPart]) {
        undertone = UNDERTONE_BY_LETTER[parsed.letterPart];
      }
      metadata.parser = "huda-numeric-letter";
      metadata.numericCode = parsed.numberPart;
      if (parsed.letterPart) metadata.letterCode = parsed.letterPart;
    }
  } else if (input.brandSlug === "kay-beauty") {
    const parsed = parseNumericAndLetter(baseCode);
    if (parsed) {
      depth = numericToDepth(parsed.numberPart, 110, 190);
      if (parsed.letterPart && UNDERTONE_BY_LETTER[parsed.letterPart]) {
        undertone = UNDERTONE_BY_LETTER[parsed.letterPart];
      }
      metadata.parser = "kay-numeric-letter";
      metadata.numericCode = parsed.numberPart;
      if (parsed.letterPart) metadata.letterCode = parsed.letterPart;
    }
  } else if (input.brandSlug === "mac") {
    const match = baseCode.match(/(NC|NW|N|C)(\d{2})/i);
    if (match) {
      const prefix = match[1].toUpperCase();
      const numberPart = Number(match[2]);
      depth = numericToDepth(numberPart, 10, 60);
      undertone = MAC_UNDERTONE_PREFIX[prefix] ?? undertone;
      metadata.parser = "mac-prefix";
      metadata.prefix = prefix;
      metadata.numericCode = numberPart;
    }
  } else if (input.brandSlug === "tirtir") {
    const parsed = parseNumericAndLetter(baseCode);
    if (parsed) {
      depth = numericToDepth(parsed.numberPart, 13, 55);
      if (parsed.letterPart && UNDERTONE_BY_LETTER[parsed.letterPart]) {
        undertone = UNDERTONE_BY_LETTER[parsed.letterPart];
      }
      metadata.parser = "tirtir-numeric-letter";
      metadata.numericCode = parsed.numberPart;
      if (parsed.letterPart) metadata.letterCode = parsed.letterPart;
    }
  } else if (input.brandSlug === "nykaa") {
    const manual = NYKAA_MANUAL[input.shadeName];
    if (manual) {
      depth = manual.depth;
      undertone = manual.undertone;
      metadata.parser = "nykaa-manual-map";
    }
  } else if (
    input.brandSlug === "maybelline" ||
    input.brandSlug === "loreal-paris"
  ) {
    const parsed = parseNumericAndLetter(baseCode);
    if (parsed) {
      const max = input.brandSlug === "maybelline" ? 380 : 520;
      depth = numericToDepth(parsed.numberPart, 102, max);
      if (parsed.letterPart && UNDERTONE_BY_LETTER[parsed.letterPart]) {
        undertone = UNDERTONE_BY_LETTER[parsed.letterPart];
      }
      metadata.parser = `${input.brandSlug}-curated-map`;
      metadata.numericCode = parsed.numberPart;
      if (parsed.letterPart) metadata.letterCode = parsed.letterPart;
    }
  }

  // Curated seed metadata should override parser-inferred values when provided.
  if (typeof input.manualDepth === "number") {
    depth = input.manualDepth;
    metadata.manualDepthOverride = true;
  }
  if (input.manualUndertone) {
    undertone = input.manualUndertone;
    metadata.manualUndertoneOverride = true;
  }

  return {
    code: baseCode || null,
    depthNumber: clampDepth(depth),
    depthBand: getDepthBand(depth),
    undertone,
    oxidizesSlightly: input.oxidizesSlightly ?? null,
    sourceNote: input.sourceNote ?? null,
    metadata
  };
}
