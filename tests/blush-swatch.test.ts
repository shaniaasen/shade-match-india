import { describe, expect, it } from "vitest";
import { getBlushSwatchHex } from "@/lib/swatch/blush";
import { getComplexionSwatchHex } from "@/lib/swatch/complexion";

describe("blush swatch mapping", () => {
  it("maps curated blush names to stable blush-like swatches", () => {
    expect(getBlushSwatchHex({ shadeName: "Peach Aura" })).toBe("#f2a08d");
    expect(getBlushSwatchHex({ shadeName: "Sweet Salmon" })).toBe("#f4a58f");
    expect(getBlushSwatchHex({ shadeName: "Dusty Rose" })).toBe("#c97c8e");
    expect(getBlushSwatchHex({ shadeName: "Bold Wine" })).toBe("#8f3b59");
    expect(getBlushSwatchHex({ shadeName: "Bora Bora" })).toBe("#e578a8");
    expect(getBlushSwatchHex({ shadeName: "Maldives" })).toBe("#f08a7c");
    expect(getBlushSwatchHex({ shadeName: "Turks and Caicos" })).toBe(
      "#b87a94"
    );
  });

  it("does not fall back to complexion skin-depth palette for blush swatches", () => {
    const blush = getBlushSwatchHex({
      shadeName: "Peach Aura",
      colorFamily: "PEACH",
      intensity: 5
    });
    const complexion = getComplexionSwatchHex(6, "PEACH");
    expect(blush).not.toBe(complexion);
  });
});
