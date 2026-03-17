import { ShadeSwatch } from "@/components/ui/shade-swatch";

export type VisualShadeOption = {
  id: string;
  displayName: string;
  category?: string | null;
  colorFamily?: string | null;
  undertone?: string | null;
  depthBand?: string | null;
  normalizedDepth?: number | null;
  swatchHex?: string | null;
};

type ShadeSelectorProps = {
  shades: VisualShadeOption[];
  selectedShadeId: string;
  disabled?: boolean;
  onSelect: (shadeId: string) => void;
};

export function ShadeSelector({
  shades,
  selectedShadeId,
  disabled = false,
  onSelect
}: ShadeSelectorProps) {
  const selected = shades.find((shade) => shade.id === selectedShadeId) ?? null;

  if (disabled) {
    return (
      <div className="rounded-xl border border-dashed border-blush-200 bg-blush-50 px-3 py-2 text-sm text-cocoa-600">
        Select a product to view shade options.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="text-cocoa-800 rounded-xl border border-blush-200 bg-blush-50 px-3 py-2 text-sm">
        {selected ? (
          <span className="inline-flex items-center gap-2">
            <ShadeSwatch
              shadeName={selected.displayName}
              swatchHex={selected.swatchHex}
              category={selected.category}
              colorFamily={selected.colorFamily}
              undertone={selected.undertone}
              depthBand={selected.depthBand}
              normalizedDepth={selected.normalizedDepth}
              selected
            />
            <span className="font-medium">{selected.displayName}</span>
          </span>
        ) : (
          "Select a shade to continue."
        )}
      </div>

      <div className="max-h-56 space-y-2 overflow-auto pr-1">
        {shades.map((shade) => {
          const isSelected = shade.id === selectedShadeId;
          return (
            <button
              key={shade.id}
              type="button"
              onClick={() => onSelect(shade.id)}
              aria-pressed={isSelected}
              className={`w-full rounded-xl border px-3 py-2.5 text-left transition ${
                isSelected
                  ? "border-berry-500 bg-blush-50 ring-1 ring-mauve-200"
                  : "border-blush-200 bg-white hover:border-mauve-200 hover:bg-blush-50/70"
              }`}
            >
              <span className="flex items-center gap-3">
                <ShadeSwatch
                  shadeName={shade.displayName}
                  swatchHex={shade.swatchHex}
                  category={shade.category}
                  colorFamily={shade.colorFamily}
                  undertone={shade.undertone}
                  depthBand={shade.depthBand}
                  normalizedDepth={shade.normalizedDepth}
                  selected={isSelected}
                />
                <span className="min-w-0 truncate text-sm font-medium text-cocoa-900">
                  {shade.displayName}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
