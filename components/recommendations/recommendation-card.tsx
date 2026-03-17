import { formatInr } from "@/lib/formatters/currency";
import { ConfidenceBadge } from "@/components/recommendations/confidence-badge";
import { ShadeSwatch } from "@/components/ui/shade-swatch";

type RecommendationCardProps = {
  item: {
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
  featured?: boolean;
};

export function RecommendationCard({
  item,
  featured = false
}: RecommendationCardProps) {
  const metaTags = [
    item.finish,
    item.coverage,
    item.noteTag,
    item.concealerUseCase ? item.concealerUseCase.replace(/_/g, " ") : null
  ].filter(Boolean);

  return (
    <article
      className={`rounded-2xl border bg-white p-5 ${
        featured
          ? "border-mauve-200 shadow-petal"
          : "border-blush-200 shadow-glow"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-cocoa-900">
            {item.brand}
          </h3>
          <p className="truncate text-sm text-cocoa-700">{item.product}</p>
          <p className="mt-1 inline-flex items-center gap-2 text-sm font-medium text-cocoa-900">
            <ShadeSwatch
              shadeName={item.targetShadeDisplayName}
              swatchHex={item.swatchHex}
              category={item.category}
              colorFamily={item.colorFamily}
              undertone={item.undertone}
              depthBand={item.depthBand}
            />
            {item.targetShadeDisplayName}
          </p>
        </div>
        <ConfidenceBadge
          label={item.confidenceLabelText}
          score={item.confidenceScore}
        />
      </div>

      <p className="text-cocoa-800 mt-3 text-sm">{item.explanation}</p>

      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        {metaTags.map((tag) => (
          <span
            key={tag}
            className="text-cocoa-800 rounded-full bg-blush-100 px-2 py-1"
          >
            {tag}
          </span>
        ))}
        {item.undertone ? (
          <span className="text-cocoa-800 rounded-full bg-mauve-100 px-2 py-1">
            {item.undertone.replace(/_/g, " ")}
          </span>
        ) : null}
        {item.depthBand ? (
          <span className="text-cocoa-800 rounded-full bg-white px-2 py-1 ring-1 ring-blush-200">
            {item.depthBand.replace(/_/g, " ")}
          </span>
        ) : null}
      </div>

      <div className="text-cocoa-800 mt-4 rounded-xl border border-blush-200 bg-blush-50 p-3 text-sm">
        <p>
          Price: {formatInr(item.listing?.priceSale ?? null)}
          {item.listing?.priceMrp ? (
            <span className="ml-2 text-xs text-cocoa-600">
              MRP {formatInr(item.listing.priceMrp)}
            </span>
          ) : null}
        </p>
        {item.listing?.productUrl ? (
          <a
            href={item.listing.productUrl}
            target="_blank"
            rel="noreferrer"
            className="decoration-berry-300 mt-2 inline-block text-xs font-semibold text-berry-600 underline underline-offset-2"
          >
            Buy on {item.listing.retailerName}
          </a>
        ) : (
          <p className="mt-2 text-xs text-cocoa-600">
            Retailer link unavailable
          </p>
        )}
      </div>
    </article>
  );
}
