import { getDeterministicFallbackSwatchHex } from "@/lib/swatch/fallback";
import { getBlushSwatchHex } from "@/lib/swatch/blush";

type ShadeSwatchProps = {
  shadeName: string;
  swatchHex: string | null | undefined;
  category?: string | null;
  colorFamily?: string | null;
  undertone?: string | null;
  depthBand?: string | null;
  normalizedDepth?: number | null;
  className?: string;
  selected?: boolean;
};

export function ShadeSwatch({
  shadeName,
  swatchHex,
  category,
  colorFamily,
  undertone,
  depthBand,
  normalizedDepth,
  className = "",
  selected = false
}: ShadeSwatchProps) {
  const normalizedCategory = category?.toUpperCase();
  const color =
    swatchHex ??
    (normalizedCategory === "BLUSH"
      ? getBlushSwatchHex({
          shadeName,
          colorFamily
        })
      : getDeterministicFallbackSwatchHex({
          undertone,
          depthBand,
          normalizedDepth
        }));

  return (
    <span
      aria-label={`Shade swatch for ${shadeName}`}
      title={shadeName}
      className={`inline-flex h-6 w-6 items-center justify-center rounded-full border border-black/10 ${selected ? "ring-cocoa-500 ring-2 ring-offset-1" : ""} ${className}`}
      style={{ backgroundColor: color }}
    >
      <span className="sr-only">{shadeName}</span>
    </span>
  );
}
