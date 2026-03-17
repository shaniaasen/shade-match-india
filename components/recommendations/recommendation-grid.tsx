import { RecommendationCard } from "@/components/recommendations/recommendation-card";
import { TopMatchCard } from "@/components/recommendations/top-match-card";

type RecommendationItem = {
  targetShadeId: string;
  brand: string;
  product: string;
  targetShadeDisplayName: string;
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
};

export function RecommendationGrid({
  alternatives
}: {
  alternatives: RecommendationItem[];
}) {
  if (alternatives.length === 0) return null;
  const [top, ...rest] = alternatives;

  return (
    <div className="space-y-4">
      <TopMatchCard item={top} />
      {rest.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {rest.map((item) => (
            <RecommendationCard key={item.targetShadeId} item={item} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
