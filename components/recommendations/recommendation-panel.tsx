import { RecommendationGrid } from "@/components/recommendations/recommendation-grid";
import { SelectedShadeSummary } from "@/components/search/selected-shade-summary";
import { EmptyState } from "@/components/states/empty-state";

type RecommendationsResponse = {
  selectedShade: {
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
  alternatives: Array<{
    targetShadeId: string;
    brand: string;
    product: string;
    targetShadeDisplayName: string;
    category?: string;
    colorFamily?: string | null;
    swatchHex?: string | null;
    confidenceScore: number;
    confidenceLabelText: string;
    explanation: string;
    finish: string;
    coverage: string;
    undertone?: string;
    depthBand?: string | null;
    concealerUseCase?: string | null;
    skinTypeTags: string[];
    noteTag: string;
    listing: {
      retailerName: string;
      productUrl: string;
      priceMrp: number;
      priceSale: number | null;
      currency: string;
    } | null;
  }>;
};

export function RecommendationPanel({
  result
}: {
  result: RecommendationsResponse;
}) {
  return (
    <section className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-4 lg:self-start">
        <SelectedShadeSummary selectedShade={result.selectedShade} />
        <p className="mt-2 text-xs text-cocoa-600">
          Shade previews are approximate and intended for quick comparison.
        </p>
      </aside>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-blush-200 bg-white p-4 shadow-glow">
          <div>
            <h3 className="hero-serif text-lg font-semibold text-cocoa-900">
              Your Matches
            </h3>
            <p className="text-xs text-cocoa-700">
              Ranked alternatives across brands in the same category.
            </p>
          </div>
          <span className="rounded-full border border-blush-200 bg-blush-50 px-3 py-1 text-xs font-semibold text-cocoa-700">
            {result.alternatives.length} results
          </span>
        </div>

        {result.alternatives.length === 0 ? (
          <EmptyState
            title="No matches yet"
            description="Try another nearby shade or switch to a similar product line."
          />
        ) : (
          <RecommendationGrid alternatives={result.alternatives} />
        )}
      </div>
    </section>
  );
}
