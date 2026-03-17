import { describe, expect, it } from "vitest";
import { selectMergeWinner } from "@/lib/ingestion/merge";

describe("catalog merge resolution", () => {
  it("uses source priority for foundation brands (fenty -> tira)", () => {
    const winner = selectMergeWinner("fenty-beauty", [
      {
        id: "tira",
        brandSlug: "fenty-beauty",
        duplicateShadeKey: "fenty:softlit:300",
        sourceRetailer: "TIRA",
        sourceConfidence: 0.8,
        scrapedAt: new Date("2026-03-15T10:00:00Z"),
        hasSourceUrl: true,
        hasProductName: true,
        hasShadeName: true,
        hasCategory: true,
        hasPrice: true,
        hasImage: true
      },
      {
        id: "sephora",
        brandSlug: "fenty-beauty",
        duplicateShadeKey: "fenty:softlit:300",
        sourceRetailer: "SEPHORA_INDIA",
        sourceConfidence: 0.95,
        scrapedAt: new Date("2026-03-15T11:00:00Z"),
        hasSourceUrl: true,
        hasProductName: true,
        hasShadeName: true,
        hasCategory: true,
        hasPrice: true,
        hasImage: true
      }
    ]);

    expect(winner.winner.id).toBe("tira");
    expect(winner.reason).toContain("Primary source");
  });

  it("prefers primary source when primary record is promotion-ready", () => {
    const winner = selectMergeWinner("huda-beauty", [
      {
        id: "tira",
        brandSlug: "huda-beauty",
        duplicateShadeKey: "huda:easy-blur:ganache560r",
        sourceRetailer: "TIRA",
        sourceConfidence: 0.9,
        scrapedAt: new Date("2026-03-15T10:00:00Z"),
        hasSourceUrl: true,
        hasProductName: true,
        hasShadeName: true,
        hasCategory: true,
        hasPrice: true,
        hasImage: true
      },
      {
        id: "nykaa",
        brandSlug: "huda-beauty",
        duplicateShadeKey: "huda:easy-blur:ganache560r",
        sourceRetailer: "NYKAA",
        sourceConfidence: 0.95,
        scrapedAt: new Date("2026-03-15T11:00:00Z"),
        hasSourceUrl: true,
        hasProductName: true,
        hasShadeName: true,
        hasCategory: true,
        hasPrice: true,
        hasImage: true
      }
    ]);

    expect(winner.winner.id).toBe("tira");
    expect(winner.usedPrimarySource).toBe(true);
  });

  it("falls back when primary record misses required fields", () => {
    const winner = selectMergeWinner("rare-beauty", [
      {
        id: "sephora",
        brandSlug: "rare-beauty",
        duplicateShadeKey: "rare:liquid-touch:110n",
        sourceRetailer: "SEPHORA_INDIA",
        sourceConfidence: 0.8,
        scrapedAt: new Date("2026-03-15T10:00:00Z"),
        hasSourceUrl: true,
        hasProductName: true,
        hasShadeName: true,
        hasCategory: true,
        hasPrice: false,
        hasImage: true
      },
      {
        id: "tira",
        brandSlug: "rare-beauty",
        duplicateShadeKey: "rare:liquid-touch:110n",
        sourceRetailer: "TIRA",
        sourceConfidence: 0.75,
        scrapedAt: new Date("2026-03-15T11:00:00Z"),
        hasSourceUrl: true,
        hasProductName: true,
        hasShadeName: true,
        hasCategory: true,
        hasPrice: true,
        hasImage: true
      }
    ]);

    expect(winner.winner.id).toBe("tira");
    expect(winner.usedPrimarySource).toBe(false);
    expect(winner.reason.toLowerCase()).toContain("fallback");
  });

  it("applies lipstick brand source priority (kiko-milano -> tira)", () => {
    const winner = selectMergeWinner("kiko-milano", [
      {
        id: "tira",
        brandSlug: "kiko-milano",
        duplicateShadeKey: "kiko:unlimited-stylo:15classicred",
        sourceRetailer: "TIRA",
        sourceConfidence: 0.85,
        scrapedAt: new Date("2026-03-15T10:00:00Z"),
        hasSourceUrl: true,
        hasProductName: true,
        hasShadeName: true,
        hasCategory: true,
        hasPrice: true,
        hasImage: true
      },
      {
        id: "nykaa",
        brandSlug: "kiko-milano",
        duplicateShadeKey: "kiko:unlimited-stylo:15classicred",
        sourceRetailer: "NYKAA",
        sourceConfidence: 0.95,
        scrapedAt: new Date("2026-03-15T11:00:00Z"),
        hasSourceUrl: true,
        hasProductName: true,
        hasShadeName: true,
        hasCategory: true,
        hasPrice: true,
        hasImage: true
      }
    ]);

    expect(winner.winner.id).toBe("tira");
    expect(winner.usedPrimarySource).toBe(true);
  });

  it("applies blush brand source priority (rare-beauty -> sephora)", () => {
    const winner = selectMergeWinner("rare-beauty", [
      {
        id: "sephora",
        brandSlug: "rare-beauty",
        duplicateShadeKey: "rare-beauty:soft-pinch-liquid-blush:blush:hope",
        sourceRetailer: "SEPHORA_INDIA",
        sourceConfidence: 0.85,
        scrapedAt: new Date("2026-03-15T10:00:00Z"),
        hasSourceUrl: true,
        hasProductName: true,
        hasShadeName: true,
        hasCategory: true,
        hasPrice: true,
        hasImage: true
      },
      {
        id: "nykaa",
        brandSlug: "rare-beauty",
        duplicateShadeKey: "rare-beauty:soft-pinch-liquid-blush:blush:hope",
        sourceRetailer: "NYKAA",
        sourceConfidence: 0.95,
        scrapedAt: new Date("2026-03-15T11:00:00Z"),
        hasSourceUrl: true,
        hasProductName: true,
        hasShadeName: true,
        hasCategory: true,
        hasPrice: true,
        hasImage: true
      }
    ]);

    expect(winner.winner.id).toBe("sephora");
    expect(winner.usedPrimarySource).toBe(true);
  });

  it("uses blush-specific override (huda-beauty -> nykaa for BLUSH)", () => {
    const winner = selectMergeWinner(
      "huda-beauty",
      [
        {
          id: "tira",
          brandSlug: "huda-beauty",
          duplicateShadeKey: "huda-beauty:blush:LIP:berry",
          sourceRetailer: "TIRA",
          sourceConfidence: 0.9,
          scrapedAt: new Date("2026-03-15T10:00:00Z"),
          hasSourceUrl: true,
          hasProductName: true,
          hasShadeName: true,
          hasCategory: true,
          hasPrice: true,
          hasImage: true
        },
        {
          id: "nykaa",
          brandSlug: "huda-beauty",
          duplicateShadeKey: "huda-beauty:blush:LIP:berry",
          sourceRetailer: "NYKAA",
          sourceConfidence: 0.8,
          scrapedAt: new Date("2026-03-15T11:00:00Z"),
          hasSourceUrl: true,
          hasProductName: true,
          hasShadeName: true,
          hasCategory: true,
          hasPrice: true,
          hasImage: true
        }
      ],
      "BLUSH"
    );

    expect(winner.winner.id).toBe("nykaa");
    expect(winner.usedPrimarySource).toBe(true);
  });
});
