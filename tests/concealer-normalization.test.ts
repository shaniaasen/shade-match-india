import { describe, expect, it } from "vitest";
import { normalizeConcealerShade } from "@/lib/concealer/normalization";

describe("concealer normalization", () => {
  it("parses MAC concealer codes", () => {
    const record = normalizeConcealerShade({
      brandSlug: "mac",
      productSlug: "studio-radiance-24hr-luminous-lift-concealer",
      shadeName: "NC42"
    });

    expect(record.code).toBe("NC42");
    expect(record.undertone).toBe("GOLDEN");
  });

  it("supports Rare numeric + undertone code and brightening intent", () => {
    const record = normalizeConcealerShade({
      brandSlug: "rare-beauty",
      productSlug: "liquid-touch-brightening-concealer",
      shadeName: "210N"
    });

    expect(record.code).toBe("210N");
    expect(record.undertone).toBe("NEUTRAL");
    expect(record.concealerUseCase).toBe("BRIGHTENING");
    expect(record.brighteningOffset).toBe(1);
  });

  it("keeps manual correction metadata for neutralizer-like shades", () => {
    const record = normalizeConcealerShade({
      brandSlug: "maybelline",
      productSlug: "instant-age-rewind-eraser-concealer",
      shadeName: "150 Neutralizer",
      manualDepth: 5,
      manualUndertone: "PEACH",
      concealerUseCase: "CORRECTING",
      isCorrectorLike: true
    });

    expect(record.depthNumber).toBe(5);
    expect(record.undertone).toBe("PEACH");
    expect(record.concealerUseCase).toBe("CORRECTING");
    expect(record.isCorrectorLike).toBe(true);
  });

  it("infers correction-adjacent intent conservatively from shade names", () => {
    const record = normalizeConcealerShade({
      brandSlug: "nykaa",
      productSlug: "matte-to-last-full-coverage-liquid-concealer",
      shadeName: "02 Yellow"
    });
    expect(record.concealerUseCase).toBe("CORRECTING");
    expect(record.isCorrectorLike).toBe(true);
    expect(record.undertone).toBe("GOLDEN");
  });
});
