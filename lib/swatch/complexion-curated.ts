import { getComplexionSwatchHex } from "@/lib/swatch/complexion";

type ComplexionContext = {
  category: "FOUNDATION" | "CONCEALER";
  brandSlug: string;
  productSlug: string;
  shadeName: string;
  normalizedDepth: number;
  undertone: string;
  isCorrectorLike?: boolean;
  concealerUseCase?: string | null;
};

const MANUAL_OVERRIDES: Record<string, string> = {
  "foundation:nykaa:skingenius-sculpting-hydrating-dewy-foundation:true tan 04":
    "#9f6646",
  "foundation:kay-beauty:hydrating-foundation:165n tan": "#8d5b43",
  "foundation:huda-beauty:easy-blur-foundation-mini:latte 300n": "#b98a69",
  "concealer:maybelline:instant-age-rewind-eraser-concealer:122 sand":
    "#b98a65",
  "concealer:huda-beauty:faux-filter-concealer:granola": "#a87a59",
  "concealer:nykaa:matte-to-last-full-coverage-liquid-concealer:03 dreamy beige":
    "#c49a7e",
  "concealer:maybelline:instant-age-rewind-eraser-concealer:150 neutralizer":
    "#efbc9b",
  "concealer:mars:spf50-pa-cancel-concealer:02 yellow": "#e5c15a",
  "concealer:mars:spf50-pa-cancel-concealer:09 orange": "#d78a43"
};

function normalizeKeyPart(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function buildKey(context: ComplexionContext): string {
  return [
    context.category.toLowerCase(),
    normalizeKeyPart(context.brandSlug),
    normalizeKeyPart(context.productSlug),
    normalizeKeyPart(context.shadeName)
  ].join(":");
}

function nudge(hex: string, r: number, g: number, b: number): string {
  const parsed = hex.replace("#", "");
  const baseR = Number.parseInt(parsed.slice(0, 2), 16);
  const baseG = Number.parseInt(parsed.slice(2, 4), 16);
  const baseB = Number.parseInt(parsed.slice(4, 6), 16);
  const clamp = (value: number) =>
    Math.max(0, Math.min(255, Math.round(value)));
  const toHex = (value: number) => clamp(value).toString(16).padStart(2, "0");
  return `#${toHex(baseR + r)}${toHex(baseG + g)}${toHex(baseB + b)}`;
}

function brandNudge(context: ComplexionContext, baseHex: string): string {
  const brand = context.brandSlug;

  if (brand === "tirtir") return nudge(baseHex, 4, 2, 6);
  if (brand === "mac") return nudge(baseHex, -2, -2, -1);
  if (brand === "fenty-beauty") return nudge(baseHex, 1, 1, 0);
  if (brand === "huda-beauty") return nudge(baseHex, 2, 0, 2);
  if (brand === "nykaa") return nudge(baseHex, 3, 1, 1);
  if (brand === "loreal-paris") return nudge(baseHex, -1, 0, 1);

  return baseHex;
}

function correctorHex(context: ComplexionContext): string | null {
  if (!context.isCorrectorLike && context.concealerUseCase !== "CORRECTING") {
    return null;
  }

  const name = normalizeKeyPart(context.shadeName);
  if (name.includes("yellow")) return "#e4c057";
  if (name.includes("orange")) return "#d2863f";
  if (name.includes("neutralizer")) return "#efb997";
  return "#efbb94";
}

export function getCuratedComplexionSwatchHex(
  context: ComplexionContext
): string {
  const manual = MANUAL_OVERRIDES[buildKey(context)];
  if (manual) return manual;

  const correction = correctorHex(context);
  if (correction) return correction;

  const base = getComplexionSwatchHex(
    context.normalizedDepth,
    context.undertone
  );
  return brandNudge(context, base);
}
