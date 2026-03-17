import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  productFindMany: vi.fn(),
  productFindUnique: vi.fn(),
  shadeFindMany: vi.fn()
}));

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    brand: {
      findMany: vi.fn()
    },
    product: {
      findMany: mocks.productFindMany,
      findUnique: mocks.productFindUnique
    },
    shade: {
      findMany: mocks.shadeFindMany
    }
  }
}));

import { getProducts, getShadesByProduct } from "@/lib/db/queries";

describe("db query dedupe", () => {
  beforeEach(() => {
    mocks.productFindMany.mockReset();
    mocks.productFindUnique.mockReset();
    mocks.shadeFindMany.mockReset();
  });

  it("returns unique canonical products per brand/category", async () => {
    mocks.productFindMany.mockResolvedValueOnce([
      {
        id: "p-duplicate",
        name: "SKINgenius Sculpting & Hydrating Dewy Foundation",
        slug: "skingenius-sculpting-and-hydrating-dewy-foundation",
        _count: { shades: 1 }
      },
      {
        id: "p-canonical",
        name: "SKINgenius Sculpting & Hydrating Dewy Foundation",
        slug: "skingenius-sculpting-hydrating-dewy-foundation",
        _count: { shades: 10 }
      },
      {
        id: "p-all-day",
        name: "All Day Matte Long Wear Liquid Foundation",
        slug: "all-day-matte-long-wear-liquid-foundation",
        _count: { shades: 15 }
      }
    ]);

    const products = await getProducts("brand-nykaa", "FOUNDATION");
    expect(products).toHaveLength(2);
    expect(products.find((item) => item.name.includes("SKINgenius"))?.id).toBe(
      "p-canonical"
    );
  });

  it("returns deduped concealer products even with title formatting variants", async () => {
    mocks.productFindMany.mockResolvedValueOnce([
      {
        id: "c-dup",
        name: "Faux Filter Concealer",
        slug: "faux-filter-concealer",
        _count: { shades: 5 }
      },
      {
        id: "c-primary",
        name: "Faux Filter Concealer",
        slug: "faux-filter-concealer-mini",
        _count: { shades: 10 }
      }
    ]);

    const products = await getProducts("brand-huda", "CONCEALER");
    expect(products).toHaveLength(1);
    expect(products[0].id).toBe("c-primary");
  });

  it("returns deduped blush products for app-facing selector", async () => {
    mocks.productFindMany.mockResolvedValueOnce([
      {
        id: "b-dup",
        name: "Soft Pinch Liquid Blush",
        slug: "soft-pinch-liquid-blush-mini",
        _count: { shades: 4 }
      },
      {
        id: "b-main",
        name: "Soft Pinch Liquid Blush",
        slug: "soft-pinch-liquid-blush",
        _count: { shades: 13 }
      }
    ]);

    const products = await getProducts("brand-rare", "BLUSH");
    expect(products).toHaveLength(1);
    expect(products[0].id).toBe("b-main");
  });

  it("loads shades from canonical sibling products for deduped product selection", async () => {
    mocks.productFindUnique.mockResolvedValueOnce({
      id: "p-canonical",
      name: "SKINgenius Sculpting & Hydrating Dewy Foundation",
      brandId: "brand-nykaa",
      category: "FOUNDATION"
    });
    mocks.productFindMany.mockResolvedValueOnce([
      {
        id: "p-canonical",
        name: "SKINgenius Sculpting & Hydrating Dewy Foundation"
      },
      {
        id: "p-duplicate",
        name: "SKINgenius Sculpting & Hydrating Dewy Foundation"
      },
      { id: "p-other", name: "All Day Matte Long Wear Liquid Foundation" }
    ]);
    mocks.shadeFindMany.mockResolvedValueOnce([
      {
        id: "s1",
        name: "True Tan 04",
        displayName: "True Tan 04",
        undertone: "WARM",
        depthBand: "TAN",
        normalizedDepth: 8,
        hexApprox: "#b07352"
      }
    ]);

    await getShadesByProduct("p-canonical");

    expect(mocks.shadeFindMany).toHaveBeenCalledTimes(1);
    const where = mocks.shadeFindMany.mock.calls[0][0].where;
    expect(where.productId.in).toEqual(["p-canonical", "p-duplicate"]);
  });
});
