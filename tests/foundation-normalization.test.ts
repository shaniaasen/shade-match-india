import { describe, expect, it } from "vitest";
import { normalizeFoundationShade } from "@/lib/foundation/normalization";

describe("foundation normalization", () => {
  it("parses Huda numeric-letter shades", () => {
    const record = normalizeFoundationShade({
      brandSlug: "huda-beauty",
      productSlug: "easy-blur-foundation-mini",
      shadeName: "Latte 300N"
    });

    expect(record.code).toBe("300N");
    expect(record.undertone).toBe("NEUTRAL");
    expect(record.depthNumber).toBeGreaterThanOrEqual(5);
  });

  it("parses Kay numeric-letter shades", () => {
    const record = normalizeFoundationShade({
      brandSlug: "kay-beauty",
      productSlug: "hydrating-foundation",
      shadeName: "165N Tan"
    });

    expect(record.code).toBe("165N");
    expect(record.undertone).toBe("NEUTRAL");
  });

  it("parses MAC NC/NW shades", () => {
    const nc = normalizeFoundationShade({
      brandSlug: "mac",
      productSlug:
        "studio-fix-fluid-spf-15-mini-soft-matte-foundation-with-hyaluronic-acid",
      shadeName: "NC42"
    });

    const nw = normalizeFoundationShade({
      brandSlug: "mac",
      productSlug:
        "studio-fix-fluid-spf-15-mini-soft-matte-foundation-with-hyaluronic-acid",
      shadeName: "NW43"
    });

    expect(nc.undertone).toBe("GOLDEN");
    expect(nw.undertone).toBe("RED_NEUTRAL");
  });

  it("uses Nykaa manual mapping for named shades", () => {
    const record = normalizeFoundationShade({
      brandSlug: "nykaa",
      productSlug: "skingenius-sculpting-hydrating-dewy-foundation",
      shadeName: "True Tan 04"
    });

    expect(record.depthNumber).toBe(8);
    expect(record.undertone).toBe("WARM");
    expect(record.metadata.parser).toBe("nykaa-manual-map");
  });

  it("supports L'Oreal cushion short code formats like N2/W8", () => {
    const vanilla = normalizeFoundationShade({
      brandSlug: "loreal-paris",
      productSlug: "infallible-cushion-foundation-24h-flawless-coverage",
      shadeName: "N2 Vanilla",
      manualDepth: 3,
      manualUndertone: "NEUTRAL"
    });

    const toffee = normalizeFoundationShade({
      brandSlug: "loreal-paris",
      productSlug: "infallible-cushion-foundation-24h-flawless-coverage",
      shadeName: "W8 Toffee",
      manualDepth: 9,
      manualUndertone: "WARM"
    });

    expect(vanilla.code).toBe("N2");
    expect(toffee.code).toBe("W8");
    expect(vanilla.depthNumber).toBe(3);
    expect(toffee.depthNumber).toBe(9);
    expect(toffee.undertone).toBe("WARM");
  });
});
