import { ShadeSwatch } from "@/components/ui/shade-swatch";

type SelectedShade = {
  brand: string;
  product: string;
  shadeName: string;
  category?: string;
  colorFamily?: string | null;
  swatchHex?: string | null;
  undertone?: string;
  depthBand?: string | null;
  concealerUseCase?: string | null;
};

export function SelectedShadeSummary({
  selectedShade
}: {
  selectedShade: SelectedShade;
}) {
  const meta = [
    selectedShade.depthBand?.replace(/_/g, " "),
    selectedShade.undertone?.replace(/_/g, " "),
    selectedShade.concealerUseCase?.replace(/_/g, " ")
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <section className="rounded-2xl border border-blush-200 bg-white p-4 shadow-glow">
      <p className="text-xs font-semibold uppercase tracking-wide text-mauve-500">
        Selected Shade
      </p>
      <div className="mt-2 flex items-center gap-3">
        <ShadeSwatch
          shadeName={selectedShade.shadeName}
          swatchHex={selectedShade.swatchHex}
          category={selectedShade.category}
          colorFamily={selectedShade.colorFamily}
          undertone={selectedShade.undertone}
          depthBand={selectedShade.depthBand}
          className="h-8 w-8"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-cocoa-900">
            {selectedShade.brand}
          </p>
          <p className="truncate text-xs text-cocoa-700">
            {selectedShade.product}
          </p>
          <p className="truncate text-sm font-semibold text-cocoa-900">
            {selectedShade.shadeName}
          </p>
        </div>
      </div>
      {meta ? (
        <p className="mt-2 rounded-lg bg-blush-50 px-2 py-1 text-xs text-cocoa-600">
          {meta}
        </p>
      ) : null}
    </section>
  );
}
