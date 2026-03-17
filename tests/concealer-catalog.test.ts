import { describe, expect, it } from "vitest";
import {
  CONCEALER_PRODUCTS,
  CONCEALER_SHADES
} from "@/lib/seed-data/concealer";

function shadesFor(productKey: string) {
  return CONCEALER_SHADES.filter(
    (shade) => shade.productKey === productKey
  ).map((shade) => shade.displayName);
}

describe("concealer catalog quality", () => {
  it("seeds all required concealer products", () => {
    const names = CONCEALER_PRODUCTS.map((entry) => entry.name);
    expect(names).toEqual(
      expect.arrayContaining([
        "Instant Age Rewind Eraser Concealer",
        "Infallible Full Wear More Than Concealer",
        "Faux Filter Concealer",
        "Studio Radiance 24HR Luminous Lift Concealer",
        "Soft Matte Full Coverage Concealer",
        "We're Even Hydrating Longwear Concealer",
        "Liquid Touch Brightening Concealer",
        "SPF50 PA++++ Cancel Concealer",
        "Matte To Last Full Coverage Liquid Concealer",
        "High Cover Concealer"
      ])
    );
    expect(names).toHaveLength(10);
  });

  it("Maybelline contains all screenshot-derived shades", () => {
    expect(shadesFor("maybelline-age-rewind-eraser-concealer")).toEqual(
      expect.arrayContaining([
        "Caramel",
        "122 Sand",
        "Ivory",
        "Fair",
        "Light",
        "Medium",
        "Honey",
        "150 Neutralizer",
        "Butterscotch"
      ])
    );
  });

  it("L'Oreal contains all screenshot-derived shades", () => {
    expect(
      shadesFor("loreal-infallible-full-wear-more-than-concealer")
    ).toEqual(expect.arrayContaining(["308", "309", "312", "314", "317"]));
  });

  it("Huda contains all screenshot-derived shades", () => {
    expect(shadesFor("huda-faux-filter-concealer")).toEqual(
      expect.arrayContaining([
        "Toasted Almond",
        "Nougat",
        "Coconut Flakes",
        "Sugar Biscuit",
        "Graham Cracker",
        "Cookie Dough",
        "Granola",
        "Caramel Corn",
        "Praline",
        "Salted Caramel"
      ])
    );
  });

  it("MAC contains all screenshot-derived shades", () => {
    expect(shadesFor("mac-studio-radiance-24hr-concealer")).toEqual(
      expect.arrayContaining([
        "NC15",
        "NC11.5",
        "NW10",
        "NW13",
        "NW15",
        "NC10",
        "NC27",
        "NC42",
        "NC44",
        "NC47",
        "NW20",
        "NW25",
        "NW30",
        "NW43",
        "NW45",
        "NC50",
        "NC20",
        "NC25",
        "NC30",
        "NC35",
        "NC37",
        "NC40",
        "NC45",
        "NW35",
        "NW40"
      ])
    );
  });

  it("Kay Beauty contains all screenshot-derived shades", () => {
    expect(shadesFor("kay-soft-matte-full-coverage-concealer")).toEqual(
      expect.arrayContaining([
        "100Y Light",
        "110N Light",
        "120P Light",
        "130P Medium",
        "140Y Medium",
        "150N Medium",
        "160N Medium",
        "170P Tan",
        "175Y Tan",
        "180P Deep"
      ])
    );
  });

  it("MARS contains all screenshot-derived shades", () => {
    expect(shadesFor("mars-spf50-cancel-concealer")).toEqual(
      expect.arrayContaining([
        "01 Veil",
        "02 Yellow",
        "03 Dreamy Beige",
        "04 Natural Charm",
        "05 Sandstone",
        "06 Honey Glow",
        "07 Caramel Charm",
        "08 Espresso Elegance",
        "Vanilla Beige",
        "Toffee Radiant",
        "09 Orange"
      ])
    );
  });

  it("Nykaa contains all screenshot-derived shades", () => {
    expect(shadesFor("nykaa-matte-to-last-concealer")).toEqual(
      expect.arrayContaining([
        "01Y Light",
        "02N Light",
        "03P Light",
        "04P Medium",
        "05Y Medium",
        "06N Medium",
        "07Y Deep",
        "08P Deep",
        "09N Deep"
      ])
    );
  });

  it("Faces Canada contains the corrected four-shade roster", () => {
    expect(shadesFor("faces-high-cover-concealer")).toEqual(
      expect.arrayContaining([
        "Caramel Crunch 03",
        "Honey Creme 02",
        "Sand Beige 01",
        "Toffee Love 04"
      ])
    );
  });

  it("Fenty and Rare have broad product-specific rosters", () => {
    const fenty = shadesFor("fenty-were-even-concealer");
    const rare = shadesFor("rare-liquid-touch-brightening-concealer");

    expect(fenty).toHaveLength(50);
    expect(rare).toHaveLength(48);
    expect(rare).toEqual(expect.arrayContaining(["110N", "210N"]));
    expect(fenty).not.toEqual(rare);
  });

  it("concealer products do not reuse one generic placeholder list", () => {
    const maybelline = shadesFor("maybelline-age-rewind-eraser-concealer");
    const huda = shadesFor("huda-faux-filter-concealer");
    const nykaa = shadesFor("nykaa-matte-to-last-concealer");

    expect(maybelline).not.toEqual(huda);
    expect(maybelline).not.toEqual(nykaa);
    expect(huda).not.toEqual(nykaa);
  });
});
