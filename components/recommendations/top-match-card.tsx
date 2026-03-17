import { RecommendationCard } from "@/components/recommendations/recommendation-card";

type RecommendationItem = {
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
};

export function TopMatchCard({ item }: { item: RecommendationItem }) {
  return (
    <div className="relative">
      <span className="absolute -top-3 left-4 z-10 rounded-full bg-berry-500 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white shadow-glow">
        Top Match
      </span>
      <RecommendationCard item={item} featured />
    </div>
  );
}
