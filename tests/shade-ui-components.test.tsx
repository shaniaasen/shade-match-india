import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ShadeSelector } from "@/components/search/shade-selector";
import { RecommendationCard } from "@/components/recommendations/recommendation-card";

describe("shade UI components", () => {
  it("renders shade selector with swatches and labels", () => {
    const html = renderToStaticMarkup(
      <ShadeSelector
        selectedShadeId="shade-2"
        disabled={false}
        onSelect={() => undefined}
        shades={[
          {
            id: "shade-1",
            displayName: "Cashew 03",
            undertone: "NEUTRAL",
            depthBand: "MEDIUM",
            swatchHex: "#b28368"
          },
          {
            id: "shade-2",
            displayName: "Nutmeg 09",
            undertone: "WARM",
            depthBand: "TAN",
            swatchHex: "#8b5c44"
          }
        ]}
      />
    );

    expect(html).toContain("Cashew 03");
    expect(html).toContain("Nutmeg 09");
    expect(html).toContain("Shade swatch for Nutmeg 09");
  });

  it("reflects selected shade state visually", () => {
    const html = renderToStaticMarkup(
      <ShadeSelector
        selectedShadeId="shade-2"
        disabled={false}
        onSelect={() => undefined}
        shades={[
          { id: "shade-1", displayName: "Ivory", swatchHex: "#f1ddcc" },
          { id: "shade-2", displayName: "Honey", swatchHex: "#9f6f54" }
        ]}
      />
    );

    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("ring-cocoa-300");
  });

  it("renders recommendation card with target shade swatch", () => {
    const html = renderToStaticMarkup(
      <RecommendationCard
        item={{
          targetShadeId: "shade-abc",
          brand: "Huda Beauty",
          product: "Faux Filter Concealer",
          targetShadeDisplayName: "Toasted Almond",
          swatchHex: "#8b5c44",
          confidenceScore: 92,
          confidenceLabelText: "Excellent Match",
          explanation:
            "Closest spot-conceal match with a similar warm undertone.",
          finish: "SOFT_MATTE",
          coverage: "FULL",
          undertone: "WARM",
          depthBand: "TAN",
          concealerUseCase: "SKIN_MATCH",
          skinTypeTags: ["COMBINATION"],
          noteTag: "Top match",
          listing: {
            retailerName: "Nykaa",
            productUrl: "https://www.nykaa.com",
            priceMrp: 1000,
            priceSale: 850,
            currency: "INR"
          }
        }}
      />
    );

    expect(html).toContain("Toasted Almond");
    expect(html).toContain("Shade swatch for Toasted Almond");
    expect(html).toContain("Excellent Match");
    expect(html.toLowerCase()).toContain("background-color:#8b5c44");
  });
});
