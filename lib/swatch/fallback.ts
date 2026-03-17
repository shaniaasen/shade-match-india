type DepthBand =
  | "VERY_LIGHT"
  | "LIGHT"
  | "LIGHT_MEDIUM"
  | "MEDIUM"
  | "TAN"
  | "DEEP"
  | "RICH_DEEP";

function depthFromBand(depthBand: string | null | undefined): number {
  const map: Record<DepthBand, number> = {
    VERY_LIGHT: 2,
    LIGHT: 4,
    LIGHT_MEDIUM: 5,
    MEDIUM: 7,
    TAN: 9,
    DEEP: 10,
    RICH_DEEP: 12
  };

  if (!depthBand) return 6;
  return map[depthBand as DepthBand] ?? 6;
}

function clamp(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function toHex(value: number): string {
  return clamp(value).toString(16).padStart(2, "0");
}

function applyUndertone(
  base: [number, number, number],
  undertone?: string | null
) {
  const [r, g, b] = base;
  const normalized = (undertone ?? "NEUTRAL").toUpperCase();
  if (normalized === "GOLDEN") return [r + 8, g + 6, b - 6] as const;
  if (normalized === "WARM") return [r + 10, g + 2, b - 4] as const;
  if (normalized === "COOL") return [r - 6, g - 3, b + 6] as const;
  if (normalized === "OLIVE") return [r - 4, g + 2, b - 2] as const;
  if (normalized === "PEACH") return [r + 10, g + 1, b + 3] as const;
  if (normalized === "RED_NEUTRAL") return [r + 8, g - 3, b + 2] as const;
  return [r, g, b] as const;
}

export function getDeterministicFallbackSwatchHex(input: {
  normalizedDepth?: number | null;
  depthBand?: string | null;
  undertone?: string | null;
}): string {
  const depth =
    typeof input.normalizedDepth === "number" &&
    Number.isFinite(input.normalizedDepth)
      ? Math.max(1, Math.min(12, Math.round(input.normalizedDepth)))
      : depthFromBand(input.depthBand);

  const baseByDepth: Record<number, [number, number, number]> = {
    1: [246, 230, 216],
    2: [241, 221, 204],
    3: [232, 210, 189],
    4: [221, 194, 168],
    5: [209, 174, 146],
    6: [195, 153, 125],
    7: [178, 131, 104],
    8: [159, 111, 84],
    9: [139, 92, 68],
    10: [118, 74, 53],
    11: [96, 58, 41],
    12: [76, 45, 31]
  };

  const adjusted = applyUndertone(
    baseByDepth[depth] ?? baseByDepth[6],
    input.undertone
  );
  return `#${toHex(adjusted[0])}${toHex(adjusted[1])}${toHex(adjusted[2])}`;
}
