type SwatchUndertone =
  | "WARM"
  | "NEUTRAL"
  | "COOL"
  | "OLIVE"
  | "GOLDEN"
  | "PEACH"
  | "RED_NEUTRAL";

const DEPTH_BASE_HEX: Record<number, string> = {
  1: "#f6e6d8",
  2: "#f1ddcc",
  3: "#e8d2bd",
  4: "#ddc2a8",
  5: "#d1ae92",
  6: "#c3997d",
  7: "#b28368",
  8: "#9f6f54",
  9: "#8b5c44",
  10: "#764a35",
  11: "#603a29",
  12: "#4c2d1f"
};

function clamp(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const normalized = hex.replace("#", "");
  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16)
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b]
    .map((channel) => clamp(channel).toString(16).padStart(2, "0"))
    .join("")}`;
}

function applyUndertone(baseHex: string, undertone: SwatchUndertone): string {
  const { r, g, b } = hexToRgb(baseHex);

  switch (undertone) {
    case "GOLDEN":
      return rgbToHex(r + 8, g + 6, b - 6);
    case "WARM":
      return rgbToHex(r + 10, g + 2, b - 4);
    case "COOL":
      return rgbToHex(r - 6, g - 3, b + 6);
    case "OLIVE":
      return rgbToHex(r - 4, g + 2, b - 2);
    case "PEACH":
      return rgbToHex(r + 10, g + 1, b + 3);
    case "RED_NEUTRAL":
      return rgbToHex(r + 8, g - 3, b + 2);
    case "NEUTRAL":
    default:
      return baseHex;
  }
}

export function getComplexionSwatchHex(
  normalizedDepth: number,
  undertone: string
): string {
  const depth = Math.max(1, Math.min(12, Math.round(normalizedDepth)));
  const base = DEPTH_BASE_HEX[depth] ?? DEPTH_BASE_HEX[6];
  return applyUndertone(base, undertone as SwatchUndertone);
}
