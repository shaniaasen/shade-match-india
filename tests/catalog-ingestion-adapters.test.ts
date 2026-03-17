import { describe, expect, it } from "vitest";
import { parseNykaaSnapshot } from "@/lib/ingestion/adapters/nykaa";
import { parseTiraSnapshot } from "@/lib/ingestion/adapters/tira";
import { parseSephoraSnapshot } from "@/lib/ingestion/adapters/sephora";

describe("catalog ingestion adapters", () => {
  it("parses nykaa snapshot payload", () => {
    const records = parseNykaaSnapshot({
      items: [
        {
          url: "https://www.nykaa.com/a/p/1",
          brand: "Nykaa",
          productName: "All Day Matte Foundation",
          category: "Foundation",
          shadeName: "Cashew 03",
          price: 699
        }
      ]
    });

    expect(records).toHaveLength(1);
    expect(records[0].sourceRetailer).toBe("NYKAA");
    expect(records[0].rawProductName).toBe("All Day Matte Foundation");
  });

  it("parses tira snapshot payload", () => {
    const records = parseTiraSnapshot({
      records: [
        {
          productUrl: "https://www.tirabeauty.com/a/p/1",
          brandName: "Huda Beauty",
          title: "Easy Blur Foundation Mini",
          categoryLabel: "Foundation",
          variantName: "Ganache 560R",
          salePrice: 1990
        }
      ]
    });

    expect(records).toHaveLength(1);
    expect(records[0].sourceRetailer).toBe("TIRA");
    expect(records[0].rawShadeName).toBe("Ganache 560R");
  });

  it("parses concealer rows from nykaa and keeps raw category/shade", () => {
    const records = parseNykaaSnapshot({
      items: [
        {
          url: "https://www.nykaa.com/maybelline-age-rewind/p/1",
          brand: "Maybelline New York",
          productName: "Instant Age Rewind Eraser Concealer",
          category: "Liquid Concealer",
          shadeName: "150 Neutralizer",
          price: 699
        }
      ]
    });

    expect(records).toHaveLength(1);
    expect(records[0].rawCategory).toBe("Liquid Concealer");
    expect(records[0].rawShadeName).toBe("150 Neutralizer");
  });

  it("parses blush rows from tira and keeps raw category/shade", () => {
    const records = parseTiraSnapshot({
      records: [
        {
          productUrl: "https://www.tirabeauty.com/a/p/blush-1",
          brandName: "KIKO Milano",
          title: "Velvet Touch Creamy Stick Blush",
          categoryLabel: "Cream Blush",
          variantName: "Rosey Beam",
          salePrice: 1090
        }
      ]
    });
    expect(records).toHaveLength(1);
    expect(records[0].rawCategory).toBe("Cream Blush");
    expect(records[0].rawShadeName).toBe("Rosey Beam");
  });

  it("expands product-level shade arrays into full variant rows", () => {
    const nykaaRecords = parseNykaaSnapshot({
      products: [
        {
          url: "https://www.nykaa.com/p/blush",
          brand: "Nykaa Cosmetics",
          productName: "Get Cheeky! Powder Blush",
          category: "Powder Blush",
          shades: ["Coral Crush", "Rose Bloom", "Peach Pop"]
        }
      ]
    });
    const tiraRecords = parseTiraSnapshot({
      products: [
        {
          productUrl: "https://www.tirabeauty.com/p/fenty-blush",
          brandName: "Fenty Beauty",
          title: "Cheeks Out Freestyle Cream Blush",
          categoryLabel: "Cream Blush",
          variants: ["Petal Poppin", "Fuego Flush", "Summertime Wine"]
        }
      ]
    });
    const sephoraRecords = parseSephoraSnapshot({
      products: [
        {
          sourceUrl: "https://www.sephora.in/p/rare-blush",
          brand: "Rare Beauty",
          product: "Soft Pinch Liquid Blush",
          category: "Liquid Blush",
          shades: ["Hope", "Happy", "Joy", "Faith"]
        }
      ]
    });

    expect(nykaaRecords.map((item) => item.rawShadeName)).toEqual([
      "Coral Crush",
      "Rose Bloom",
      "Peach Pop"
    ]);
    expect(tiraRecords.map((item) => item.rawShadeName)).toEqual([
      "Petal Poppin",
      "Fuego Flush",
      "Summertime Wine"
    ]);
    expect(sephoraRecords).toHaveLength(4);
  });

  it("parses sephora snapshot payload", () => {
    const records = parseSephoraSnapshot({
      products: [
        {
          sourceUrl: "https://www.sephora.in/a/p/1",
          brand: "Fenty Beauty",
          product: "Gloss Bomb Stix High-Shine Gloss Stick",
          category: "Lipstick",
          shade: "Hot Chocolit",
          priceInr: 2600
        }
      ]
    });

    expect(records).toHaveLength(1);
    expect(records[0].sourceRetailer).toBe("SEPHORA_INDIA");
    expect(records[0].rawShadeName).toBe("Hot Chocolit");
  });
});
