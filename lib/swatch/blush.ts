const FAMILY_BASE: Record<string, string> = {
  BABY_PINK: "#f6b7c8",
  SOFT_PINK: "#eaa1b3",
  ROSE_PINK: "#de7f95",
  DUSTY_ROSE: "#c47b8f",
  MAUVE: "#ad6f92",
  PEACH: "#ee9a84",
  PEACH_CORAL: "#ef8a78",
  CORAL: "#ea786c",
  APRICOT: "#e7a073",
  NUDE: "#c98e7a",
  BEIGE_NUDE: "#b98774",
  TERRACOTTA: "#b55f4f",
  WARM_BROWN_NUDE: "#9d6a5c",
  BERRY: "#a34f73",
  PLUM: "#84476a",
  RED_BLUSH: "#c14e5e"
};

const NAME_OVERRIDES: Record<string, string> = {
  peachaura: "#f2a08d",
  sweetsalmon: "#f4a58f",
  dustyrose: "#c97c8e",
  boldwine: "#8f3b59",
  borabora: "#e578a8",
  maldives: "#f08a7c",
  turksandcaicos: "#b87a94"
};

function normalizeToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function clamp(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function hexToRgb(hex: string): [number, number, number] {
  const cleaned = hex.replace("#", "");
  const value =
    cleaned.length === 3
      ? cleaned
          .split("")
          .map((char) => `${char}${char}`)
          .join("")
      : cleaned;
  const int = Number.parseInt(value, 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

function toHexChannel(value: number): string {
  return clamp(value).toString(16).padStart(2, "0");
}

function rgbToHex([r, g, b]: [number, number, number]): string {
  return `#${toHexChannel(r)}${toHexChannel(g)}${toHexChannel(b)}`;
}

function nudgeForIntensity(hex: string, intensity?: number | null): string {
  if (typeof intensity !== "number" || !Number.isFinite(intensity)) return hex;
  const [r, g, b] = hexToRgb(hex);
  const delta = (Math.max(1, Math.min(10, intensity)) - 5) * 4;
  return rgbToHex([r + delta, g + delta / 2, b + delta / 3]);
}

function chooseFamilyFromName(shadeName: string): keyof typeof FAMILY_BASE {
  const token = normalizeToken(shadeName);
  if (token.includes("berry") || token.includes("wine")) return "BERRY";
  if (token.includes("plum")) return "PLUM";
  if (token.includes("mauve")) return "MAUVE";
  if (token.includes("rose")) return "ROSE_PINK";
  if (token.includes("pink")) return "SOFT_PINK";
  if (token.includes("apricot")) return "APRICOT";
  if (token.includes("coral")) return "CORAL";
  if (token.includes("peach") || token.includes("salmon")) return "PEACH";
  if (token.includes("terracotta")) return "TERRACOTTA";
  if (token.includes("nude") || token.includes("beige")) return "NUDE";
  if (token.includes("red")) return "RED_BLUSH";
  return "SOFT_PINK";
}

function extractSourceHex(rawPayload: unknown): string | null {
  if (!rawPayload || typeof rawPayload !== "object") return null;
  const payload = rawPayload as Record<string, unknown>;
  const candidates = [
    payload.swatchHex,
    (payload.shade as Record<string, unknown> | undefined)?.swatchHex,
    (payload.variant as Record<string, unknown> | undefined)?.swatchHex
  ];
  for (const candidate of candidates) {
    if (
      typeof candidate === "string" &&
      /^#?[0-9a-f]{6}$/i.test(candidate.trim())
    ) {
      return candidate.startsWith("#") ? candidate : `#${candidate}`;
    }
  }
  return null;
}

export function getBlushSwatchHex(input: {
  shadeName: string;
  colorFamily?: string | null;
  intensity?: number | null;
  rawPayload?: unknown;
}): string {
  const sourceHex = extractSourceHex(input.rawPayload);
  if (sourceHex) return sourceHex;

  const override = NAME_OVERRIDES[normalizeToken(input.shadeName)];
  if (override) return override;

  const family =
    (input.colorFamily?.toUpperCase() as
      | keyof typeof FAMILY_BASE
      | undefined) ?? chooseFamilyFromName(input.shadeName);

  const base = FAMILY_BASE[family] ?? FAMILY_BASE.SOFT_PINK;
  return nudgeForIntensity(base, input.intensity);
}
