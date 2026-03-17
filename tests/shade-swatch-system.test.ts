import { describe, expect, it } from "vitest";
import {
  FOUNDATION_PRODUCTS,
  FOUNDATION_SHADES
} from "@/lib/seed-data/foundation";
import { normalizeFoundationShade } from "@/lib/foundation/normalization";
import {
  CONCEALER_PRODUCTS,
  CONCEALER_SHADES
} from "@/lib/seed-data/concealer";
import { normalizeConcealerShade } from "@/lib/concealer/normalization";
import { LIPSTICK_PRODUCTS, LIPSTICK_SHADES } from "@/lib/seed-data/lipstick";
import { normalizeLipstickShade } from "@/lib/lipstick/normalization";
import { getComplexionSwatchHex } from "@/lib/swatch/complexion";
import { getDeterministicFallbackSwatchHex } from "@/lib/swatch/fallback";

describe("shade swatch system", () => {
  it("returns stable deterministic swatches for the same input", () => {
    const swatchA = getComplexionSwatchHex(8, "WARM");
    const swatchB = getComplexionSwatchHex(8, "WARM");

    expect(swatchA).toBe(swatchB);
    expect(swatchA).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it("foundation seeded shades can be assigned swatches", () => {
    for (const shade of FOUNDATION_SHADES) {
      expect(shade.swatchHex).toMatch(/^#[0-9a-f]{6}$/i);
      const product = FOUNDATION_PRODUCTS.find(
        (entry) => entry.key === shade.productKey
      );
      expect(product).toBeDefined();
      const normalized = normalizeFoundationShade({
        brandSlug: product!.brandSlug,
        productSlug: product!.slug,
        shadeName: shade.displayName,
        manualDepth: shade.manualDepth,
        manualUndertone: shade.manualUndertone
      });
      const swatch = getComplexionSwatchHex(
        normalized.depthNumber,
        normalized.undertone
      );
      expect(swatch).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it("concealer seeded shades can be assigned swatches", () => {
    for (const shade of CONCEALER_SHADES) {
      expect(shade.swatchHex).toMatch(/^#[0-9a-f]{6}$/i);
      const product = CONCEALER_PRODUCTS.find(
        (entry) => entry.key === shade.productKey
      );
      expect(product).toBeDefined();
      const normalized = normalizeConcealerShade({
        brandSlug: product!.brandSlug,
        productSlug: product!.slug,
        shadeName: shade.displayName,
        manualDepth: shade.manualDepth,
        manualUndertone: shade.manualUndertone,
        concealerUseCase: shade.concealerUseCase,
        brighteningOffset: shade.brighteningOffset,
        isCorrectorLike: shade.isCorrectorLike
      });
      const swatch = getComplexionSwatchHex(
        normalized.depthNumber,
        normalized.undertone
      );
      expect(swatch).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it("lipstick seeded shades have deterministic swatches", () => {
    for (const shade of LIPSTICK_SHADES) {
      expect(shade.swatchHex).toMatch(/^#[0-9a-f]{6}$/i);
      const product = LIPSTICK_PRODUCTS.find(
        (entry) => entry.key === shade.productKey
      );
      expect(product).toBeDefined();
      const normalized = normalizeLipstickShade({
        brandSlug: product!.brandSlug,
        productSlug: product!.slug,
        shadeName: shade.displayName,
        finish: product!.finish,
        manualFamily: shade.manualFamily,
        manualSubFamily: shade.manualSubFamily,
        manualToneDepth: shade.manualToneDepth,
        manualUndertoneBias: shade.manualUndertoneBias
      });
      expect(normalized.swatchHex).toBe(shade.swatchHex);
    }
  });

  it("special-use concealers get correction-oriented swatches", () => {
    const neutralizer = CONCEALER_SHADES.find(
      (shade) =>
        shade.productKey === "maybelline-age-rewind-eraser-concealer" &&
        shade.displayName === "150 Neutralizer"
    );
    const yellow = CONCEALER_SHADES.find(
      (shade) =>
        shade.productKey === "mars-spf50-cancel-concealer" &&
        shade.displayName === "02 Yellow"
    );
    const orange = CONCEALER_SHADES.find(
      (shade) =>
        shade.productKey === "mars-spf50-cancel-concealer" &&
        shade.displayName === "09 Orange"
    );

    expect(neutralizer?.swatchHex).toBe("#efbc9b");
    expect(yellow?.swatchHex).toBe("#e5c15a");
    expect(orange?.swatchHex).toBe("#d78a43");
  });

  it("different undertones at similar depth produce different hex", () => {
    const warm = getComplexionSwatchHex(8, "WARM");
    const cool = getComplexionSwatchHex(8, "COOL");
    expect(warm).not.toBe(cool);
  });

  it("different depth bands produce visibly different fallback swatches", () => {
    const light = getDeterministicFallbackSwatchHex({
      depthBand: "LIGHT",
      undertone: "NEUTRAL"
    });
    const deep = getDeterministicFallbackSwatchHex({
      depthBand: "DEEP",
      undertone: "NEUTRAL"
    });
    expect(light).not.toBe(deep);
  });
});
