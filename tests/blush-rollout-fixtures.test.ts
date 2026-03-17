import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function loadJson<T>(path: string): T {
  return JSON.parse(readFileSync(resolve(process.cwd(), path), "utf-8")) as T;
}

describe("blush ingestion fixtures", () => {
  it("cover all configured blush source families", () => {
    const nykaa = loadJson<{ products: Array<{ brand: string }> }>(
      "data/ingestion/blush/nykaa-snapshot.json"
    );
    const tira = loadJson<{ products: Array<{ brandName: string }> }>(
      "data/ingestion/blush/tira-snapshot.json"
    );
    const sephora = loadJson<{ products: Array<{ brand: string }> }>(
      "data/ingestion/blush/sephora-snapshot.json"
    );

    const nykaaBrands = new Set(nykaa.products.map((item) => item.brand));
    const tiraBrands = new Set(tira.products.map((item) => item.brandName));
    const sephoraBrands = new Set(sephora.products.map((item) => item.brand));

    const expectedNykaa = [
      "Nykaa Cosmetics",
      "M.A.C",
      "e.l.f. Cosmetics",
      "Kay Beauty",
      "Charlotte Tilbury",
      "Dior",
      "Huda Beauty",
      "MARS",
      "Maybelline New York",
      "NARS",
      "RENEE"
    ];
    const expectedTira = ["KIKO Milano", "Kiro", "Fenty Beauty", "SUGAR"];

    for (const brand of expectedNykaa) {
      expect(nykaaBrands.has(brand)).toBe(true);
    }
    for (const brand of expectedTira) {
      expect(tiraBrands.has(brand)).toBe(true);
    }
    expect(sephoraBrands.has("Rare Beauty")).toBe(true);
  });

  it("include powder, cream, and liquid blush categories in fixtures", () => {
    const nykaa = loadJson<{ products: Array<{ category: string }> }>(
      "data/ingestion/blush/nykaa-snapshot.json"
    );
    const tira = loadJson<{ products: Array<{ categoryLabel: string }> }>(
      "data/ingestion/blush/tira-snapshot.json"
    );
    const sephora = loadJson<{ products: Array<{ category: string }> }>(
      "data/ingestion/blush/sephora-snapshot.json"
    );

    const categories = [
      ...nykaa.products.map((item) => item.category.toLowerCase()),
      ...tira.products.map((item) => item.categoryLabel.toLowerCase()),
      ...sephora.products.map((item) => item.category.toLowerCase())
    ].join(" ");

    expect(categories).toContain("powder blush");
    expect(categories).toContain("cream blush");
    expect(categories).toContain("liquid blush");
  });

  it("provide non-trivial Rare Beauty shade coverage", () => {
    const sephora = loadJson<{
      products: Array<{ brand: string; shades: string[] }>;
    }>("data/ingestion/blush/sephora-snapshot.json");
    const rareProducts = sephora.products.filter(
      (item) => item.brand === "Rare Beauty"
    );
    const rareShadeCount = rareProducts.reduce(
      (count, product) => count + product.shades.length,
      0
    );
    const uniqueRareShadeCount = new Set(
      rareProducts.flatMap((product) => product.shades)
    ).size;

    expect(rareProducts.length).toBeGreaterThan(1);
    expect(rareShadeCount).toBeGreaterThan(12);
    expect(uniqueRareShadeCount).toBeGreaterThan(12);
  });

  it("provides multi-product coverage for most configured brands", () => {
    const nykaa = loadJson<{ products: Array<{ brand: string }> }>(
      "data/ingestion/blush/nykaa-snapshot.json"
    );
    const tira = loadJson<{ products: Array<{ brandName: string }> }>(
      "data/ingestion/blush/tira-snapshot.json"
    );

    const nykaaCounts = nykaa.products.reduce<Record<string, number>>(
      (acc, product) => {
        acc[product.brand] = (acc[product.brand] ?? 0) + 1;
        return acc;
      },
      {}
    );
    const tiraCounts = tira.products.reduce<Record<string, number>>(
      (acc, product) => {
        acc[product.brandName] = (acc[product.brandName] ?? 0) + 1;
        return acc;
      },
      {}
    );

    expect(Object.values(nykaaCounts).every((count) => count >= 2)).toBe(true);
    expect(Object.values(tiraCounts).every((count) => count >= 2)).toBe(true);
  });
});
