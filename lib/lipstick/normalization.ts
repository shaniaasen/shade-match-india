import { FinishType, Undertone } from "@prisma/client";

export type LipstickColorFamily =
  | "CLEAR"
  | "NUDE"
  | "BEIGE_NUDE"
  | "PEACH_NUDE"
  | "ROSY_NUDE"
  | "MAUVE"
  | "PINK"
  | "ROSE"
  | "CORAL"
  | "ORANGE_RED"
  | "TRUE_RED"
  | "BLUE_RED"
  | "BRICK_RED"
  | "BERRY"
  | "WINE"
  | "PLUM"
  | "FUCHSIA"
  | "BROWN"
  | "CHOCOLATE_BROWN";

type NormalizeLipstickShadeInput = {
  brandSlug: string;
  productSlug: string;
  shadeName: string;
  finish: FinishType;
  manualFamily?: LipstickColorFamily;
  manualSubFamily?: string;
  manualToneDepth?: number;
  manualUndertoneBias?: Undertone;
  manualSwatchHex?: string;
};

type LipstickNormalizationResult = {
  code: string | null;
  colorFamily: LipstickColorFamily;
  subFamily: string | null;
  toneDepth: number;
  undertoneBias: Undertone;
  intensity: number;
  undertone: Undertone;
  swatchHex: string;
  metadata: Record<string, string | number | boolean>;
};

const FAMILY_BASE_HEX: Record<LipstickColorFamily, string> = {
  CLEAR: "#f3e6e6",
  NUDE: "#b77a66",
  BEIGE_NUDE: "#b78b72",
  PEACH_NUDE: "#c68b74",
  ROSY_NUDE: "#ba7f78",
  MAUVE: "#9a6b78",
  PINK: "#ca6f8c",
  ROSE: "#be6677",
  CORAL: "#c86d5e",
  ORANGE_RED: "#c9583f",
  TRUE_RED: "#b9373f",
  BLUE_RED: "#9e2f43",
  BRICK_RED: "#9b4b3f",
  BERRY: "#8e3f63",
  WINE: "#6f2b45",
  PLUM: "#6f4668",
  FUCHSIA: "#b13f7a",
  BROWN: "#7f4d44",
  CHOCOLATE_BROWN: "#5f3a33"
};

function clamp(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function toHex(value: number): string {
  return clamp(value).toString(16).padStart(2, "0");
}

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  const parsed = Number.parseInt(value, 16);
  return [(parsed >> 16) & 255, (parsed >> 8) & 255, parsed & 255];
}

function inferUndertoneFromFamily(family: LipstickColorFamily): Undertone {
  if (
    family === "PEACH_NUDE" ||
    family === "CORAL" ||
    family === "ORANGE_RED" ||
    family === "BRICK_RED" ||
    family === "BROWN" ||
    family === "CHOCOLATE_BROWN"
  ) {
    return "WARM";
  }
  if (family === "BLUE_RED" || family === "PLUM" || family === "FUCHSIA") {
    return "COOL";
  }
  if (family === "TRUE_RED" || family === "BERRY" || family === "WINE") {
    return "RED_NEUTRAL";
  }
  if (family === "ROSY_NUDE" || family === "ROSE" || family === "PINK") {
    return "PEACH";
  }
  return "NEUTRAL";
}

function applyToneDepth(
  rgb: [number, number, number],
  toneDepth: number
): [number, number, number] {
  const delta = (toneDepth - 5) * 9;
  return [rgb[0] - delta, rgb[1] - delta, rgb[2] - delta];
}

function applyUndertoneBias(
  rgb: [number, number, number],
  undertoneBias: Undertone
): [number, number, number] {
  const [r, g, b] = rgb;
  if (undertoneBias === "WARM" || undertoneBias === "GOLDEN") {
    return [r + 7, g + 3, b - 4];
  }
  if (undertoneBias === "COOL") {
    return [r - 6, g - 3, b + 7];
  }
  if (undertoneBias === "RED_NEUTRAL") {
    return [r + 5, g - 2, b + 1];
  }
  if (undertoneBias === "PEACH") {
    return [r + 6, g + 1, b + 2];
  }
  return [r, g, b];
}

function applyFinish(
  rgb: [number, number, number],
  finish: FinishType
): [number, number, number] {
  if (finish === "RADIANT" || finish === "SATIN") {
    return [rgb[0] + 8, rgb[1] + 5, rgb[2] + 5];
  }
  if (finish === "MATTE" || finish === "SOFT_MATTE") {
    return [rgb[0] - 4, rgb[1] - 4, rgb[2] - 4];
  }
  return rgb;
}

export function lipstickColorFamilyLabel(family: string | null): string {
  if (!family) return "lip color";
  return family.toLowerCase().replace(/_/g, " ");
}

function inferFamilyFromName(shadeName: string): LipstickColorFamily {
  const token = shadeName.toLowerCase();
  if (token.includes("clear")) return "CLEAR";
  if (token.includes("chocolit") || token.includes("chocolate")) {
    return "CHOCOLATE_BROWN";
  }
  if (
    token.includes("beige nude") ||
    token.includes("velvet teddy") ||
    token.includes("cappuccino")
  ) {
    return "BEIGE_NUDE";
  }
  if (
    token.includes("rosy nude") ||
    token.includes("pillow talk") ||
    token.includes("twig")
  ) {
    return "ROSY_NUDE";
  }
  if (token.includes("peach")) return "PEACH_NUDE";
  if (token.includes("mauve")) return "MAUVE";
  if (token.includes("rose")) return "ROSE";
  if (token.includes("fuchsia") || token.includes("magenta")) return "FUCHSIA";
  if (token.includes("pink")) return "PINK";
  if (token.includes("coral")) return "CORAL";
  if (
    token.includes("ruby woo") ||
    token.includes("russian red") ||
    token.includes("blue red")
  ) {
    return "BLUE_RED";
  }
  if (
    token.includes("chili") ||
    token.includes("brick") ||
    token.includes("cabernet")
  ) {
    return "BRICK_RED";
  }
  if (token.includes("orange red")) return "ORANGE_RED";
  if (
    token.includes("wine") ||
    token.includes("mulled") ||
    token.includes("cabernet")
  ) {
    return "WINE";
  }
  if (token.includes("plum") || token.includes("violet")) return "PLUM";
  if (
    token.includes("berry") ||
    token.includes("hibiscus") ||
    token.includes("high'biscus")
  ) {
    return "BERRY";
  }
  if (
    token.includes("red") ||
    token.includes("rouge") ||
    token.includes("ruby") ||
    token.includes("mvp")
  ) {
    return "TRUE_RED";
  }
  if (
    token.includes("brown") ||
    token.includes("coffee") ||
    token.includes("cocoa") ||
    token.includes("toffee") ||
    token.includes("kaapi")
  ) {
    return "BROWN";
  }
  if (
    token.includes("nude") ||
    token.includes("latte") ||
    token.includes("caramel") ||
    token.includes("teddy")
  ) {
    return "NUDE";
  }
  return "NUDE";
}

function inferToneDepthFromFamily(family: LipstickColorFamily): number {
  if (
    family === "CLEAR" ||
    family === "BEIGE_NUDE" ||
    family === "PEACH_NUDE" ||
    family === "ROSY_NUDE"
  ) {
    return 4;
  }
  if (family === "NUDE" || family === "PINK" || family === "ROSE") return 5;
  if (family === "MAUVE" || family === "CORAL" || family === "TRUE_RED") {
    return 6;
  }
  if (family === "BLUE_RED" || family === "BRICK_RED" || family === "BERRY") {
    return 7;
  }
  if (family === "WINE" || family === "PLUM" || family === "FUCHSIA") {
    return 8;
  }
  return 7;
}

export function getLipstickSwatchHex(input: {
  colorFamily: LipstickColorFamily;
  toneDepth: number;
  undertoneBias: Undertone;
  finish: FinishType;
}): string {
  const base = hexToRgb(FAMILY_BASE_HEX[input.colorFamily]);
  const toned = applyToneDepth(base, input.toneDepth);
  const undertoneAdjusted = applyUndertoneBias(toned, input.undertoneBias);
  const finished = applyFinish(undertoneAdjusted, input.finish);
  return `#${toHex(finished[0])}${toHex(finished[1])}${toHex(finished[2])}`;
}

export function normalizeLipstickShade(
  input: NormalizeLipstickShadeInput
): LipstickNormalizationResult {
  const codeMatch = input.shadeName.match(/^([0-9]+[A-Za-z]?)\s+/);
  const colorFamily =
    input.manualFamily ?? inferFamilyFromName(input.shadeName);
  const undertoneBias =
    input.manualUndertoneBias ?? inferUndertoneFromFamily(colorFamily);
  const toneDepth = Math.max(
    2,
    Math.min(9, input.manualToneDepth ?? inferToneDepthFromFamily(colorFamily))
  );
  const swatchHex =
    input.manualSwatchHex ??
    getLipstickSwatchHex({
      colorFamily,
      toneDepth,
      undertoneBias,
      finish: input.finish
    });

  return {
    code: codeMatch ? codeMatch[1] : null,
    colorFamily,
    subFamily: input.manualSubFamily ?? null,
    toneDepth,
    undertoneBias,
    intensity: Math.max(3, Math.min(10, toneDepth + 2)),
    undertone: undertoneBias,
    swatchHex,
    metadata: {
      domain: "lipstick",
      colorFamily,
      subFamily: input.manualSubFamily ?? "",
      toneDepth,
      undertoneBias
    }
  };
}
