import { describe, expect, it } from "vitest";
import {
  FOUNDATION_PRODUCTS,
  FOUNDATION_SHADES
} from "@/lib/seed-data/foundation";

function getProductShades(productKey: string) {
  return FOUNDATION_SHADES.filter(
    (shade) => shade.productKey === productKey
  ).map((shade) => shade.displayName);
}

describe("foundation catalog quality", () => {
  it("contains required foundation products and brands", () => {
    const names = FOUNDATION_PRODUCTS.map((product) => product.name);

    expect(names).toEqual(
      expect.arrayContaining([
        "Soft'Lit Naturally Luminous Foundation",
        "Easy Blur Foundation Mini",
        "Hydrating Foundation",
        "Infallible 32H Fresh Wear Foundation",
        "Infallible Cushion Foundation, 24H Flawless Coverage",
        "Studio Fix Fluid SPF 15 Mini Soft Matte Foundation With Hyaluronic Acid",
        "Fit Me Matte+Poreless 16H Oil Control Foundation With SPF 22 PA++",
        "SKINgenius Sculpting & Hydrating Dewy Foundation",
        "All Day Matte Long Wear Liquid Foundation",
        "Mask Fit Red Cushion"
      ])
    );
  });

  it("Kay Beauty has realistic brand-specific tan/deep shades", () => {
    const kay = getProductShades("kay-hydrating-foundation");
    expect(kay).toEqual(
      expect.arrayContaining(["155Y Tan", "165N Tan", "170Y Tan"])
    );
  });

  it("Nykaa SKINgenius preserves known 5 shades", () => {
    const nykaa = getProductShades("nykaa-skingenius-foundation");
    expect(nykaa).toEqual(
      expect.arrayContaining([
        "Pure Ivory 01",
        "Almond Beige 02",
        "Warm Sand 03",
        "True Tan 04",
        "Golden Honey 05"
      ])
    );
    expect(nykaa.length).toBeGreaterThanOrEqual(10);
  });

  it("uses corrected exact L'Oreal cushion roster", () => {
    const cushion = getProductShades("loreal-infallible-cushion-foundation");
    expect(cushion).toEqual([
      "N 250",
      "N 127",
      "N 140",
      "N 100",
      "W 260",
      "C 300",
      "C 320",
      "N 365",
      "N 384",
      "W 257"
    ]);
  });

  it("uses corrected exact MAC mini Studio Fix roster", () => {
    const mac = getProductShades("mac-studio-fix-fluid-mini");
    expect(mac).toEqual([
      "NC15",
      "NC40",
      "NC35",
      "NC37",
      "NC25",
      "NC30",
      "NC45",
      "NC20",
      "NC42",
      "NC41"
    ]);
  });

  it("uses corrected exact Maybelline Fit Me roster", () => {
    const maybelline = getProductShades("maybelline-fit-me-16h-foundation");
    expect(maybelline).toEqual([
      "128 Warm Nude",
      "Natural Buff",
      "260",
      "329",
      "339",
      "115 Ivory",
      "118 Light Beige",
      "125 Nude Beige",
      "Classic Ivory",
      "220 Natural Beige",
      "228 Soft Tan",
      "310 Sun Beige",
      "330 Toffee",
      "332 Golden Caramel",
      "340 Cappuccino",
      "123 Soft Nude",
      "312 Golden",
      "326 Warm Tan",
      "126 Light Pecan",
      "127 Golden Honey",
      "137 Golden Tan"
    ]);
  });

  it("uses corrected exact Nykaa All Day Matte roster", () => {
    const allDay = getProductShades("nykaa-all-day-matte-foundation");
    expect(allDay).toEqual([
      "Cashew 03",
      "Vanilla 02",
      "Petal 04",
      "Biscuit 05",
      "Nutmeg 09",
      "Maple 10",
      "Hazelnut 12",
      "Honey 13",
      "Coffee 14",
      "Chestnut 15",
      "Ivory 01",
      "Beige 06",
      "Sand 07",
      "Olive 08",
      "Mocha 11"
    ]);
  });

  it("Fenty Soft'Lit includes 50 shades", () => {
    const fenty = getProductShades("fenty-softlit-foundation");
    expect(fenty).toHaveLength(50);
    expect(fenty).toEqual(expect.arrayContaining(["100", "330", "498"]));
  });

  it("TIRTIR contains supplied shade roster including incomplete 18G entry", () => {
    const tirtir = getProductShades("tirtir-mask-fit-red-cushion");
    expect(tirtir).toHaveLength(31);
    expect(tirtir).toEqual(
      expect.arrayContaining([
        "21N Ivory",
        "25N Mocha",
        "31N French Beige",
        "18G"
      ])
    );
  });

  it("foundation shade sets differ by brand/product and are not recycled", () => {
    const kay = getProductShades("kay-hydrating-foundation");
    const maybelline = getProductShades("maybelline-fit-me-16h-foundation");
    const huda = getProductShades("huda-easy-blur-foundation-mini");

    expect(kay).not.toEqual(maybelline);
    expect(kay).not.toEqual(huda);
    expect(maybelline).not.toEqual(huda);
  });
});
