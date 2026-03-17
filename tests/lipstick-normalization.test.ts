import { describe, expect, it } from "vitest";
import {
  getLipstickSwatchHex,
  normalizeLipstickShade
} from "@/lib/lipstick/normalization";

describe("lipstick normalization", () => {
  it("maps iconic shades to sensible families", () => {
    const rubyWoo = normalizeLipstickShade({
      brandSlug: "mac",
      productSlug: "macximal-matte-mini-lipstick",
      shadeName: "Ruby Woo",
      finish: "MATTE"
    });
    const chili = normalizeLipstickShade({
      brandSlug: "mac",
      productSlug: "macximal-matte-mini-lipstick",
      shadeName: "Chili",
      finish: "MATTE"
    });
    const velvetTeddy = normalizeLipstickShade({
      brandSlug: "mac",
      productSlug: "macximal-matte-mini-lipstick",
      shadeName: "Velvet Teddy",
      finish: "MATTE"
    });
    const pillowTalk = normalizeLipstickShade({
      brandSlug: "charlotte-tilbury",
      productSlug: "matte-revolution",
      shadeName: "Pillow Talk",
      finish: "MATTE"
    });
    const hotChocolit = normalizeLipstickShade({
      brandSlug: "fenty-beauty",
      productSlug: "gloss-bomb-stix-high-shine-gloss-stick",
      shadeName: "Hot Chocolit",
      finish: "RADIANT"
    });
    const clear = normalizeLipstickShade({
      brandSlug: "elf-cosmetics",
      productSlug: "lip-lacquer",
      shadeName: "Clear",
      finish: "RADIANT"
    });

    expect(rubyWoo.colorFamily).toBe("BLUE_RED");
    expect(chili.colorFamily).toBe("BRICK_RED");
    expect(velvetTeddy.colorFamily).toBe("BEIGE_NUDE");
    expect(pillowTalk.colorFamily).toBe("ROSY_NUDE");
    expect(hotChocolit.colorFamily).toBe("CHOCOLATE_BROWN");
    expect(clear.colorFamily).toBe("CLEAR");
  });

  it("produces deterministic lipstick swatches", () => {
    const swatchA = getLipstickSwatchHex({
      colorFamily: "BLUE_RED",
      toneDepth: 7,
      undertoneBias: "COOL",
      finish: "MATTE"
    });
    const swatchB = getLipstickSwatchHex({
      colorFamily: "BLUE_RED",
      toneDepth: 7,
      undertoneBias: "COOL",
      finish: "MATTE"
    });
    expect(swatchA).toBe(swatchB);
    expect(swatchA).toMatch(/^#[0-9a-f]{6}$/i);
  });
});
