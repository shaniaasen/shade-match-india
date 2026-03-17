import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { GET as getBrandsRoute } from "@/app/api/brands/route";
import { GET as getProductsRoute } from "@/app/api/products/route";
import { GET as getShadesRoute } from "@/app/api/shades/route";

vi.mock("@/lib/db/queries", () => ({
  getBrands: vi.fn(async () => [
    { id: "1", name: "Huda Beauty", slug: "huda-beauty" },
    { id: "1", name: "Huda Beauty", slug: "huda-beauty" },
    { id: "2", name: "Maybelline", slug: "maybelline" }
  ]),
  getProducts: vi.fn(async () => [
    {
      id: "10",
      name: "FauxFilter Luminous Matte Concealer",
      slug: "fauxfilter-luminous-matte-concealer"
    },
    {
      id: "10b",
      name: "FauxFilter Luminous Matte Concealer",
      slug: "fauxfilter-luminous-matte-concealer"
    },
    {
      id: "11",
      name: "Fit Me Matte + Poreless Foundation",
      slug: "fit-me-matte-poreless-foundation"
    }
  ]),
  getShadesByProduct: vi.fn(async () => [
    { id: "100", name: "2.5 Nougat", displayName: "2.5 Nougat" },
    { id: "100b", name: "2.5 Nougat", displayName: "2.5 Nougat" },
    { id: "101", name: "4.5 Granola", displayName: "4.5 Granola" }
  ])
}));

describe("catalog option APIs", () => {
  it("returns deduped brand options", async () => {
    const req = new NextRequest(
      "http://localhost/api/brands?category=CONCEALER"
    );
    const response = await getBrandsRoute(req);
    const payload = await response.json();

    expect(payload.data).toHaveLength(2);
    expect(payload.data[0].name).toBe("Huda Beauty");
  });

  it("returns deduped product options", async () => {
    const req = new NextRequest(
      "http://localhost/api/products?brandId=1&category=CONCEALER"
    );
    const response = await getProductsRoute(req);
    const payload = await response.json();

    expect(payload.data).toHaveLength(2);
    expect(payload.data[0].name).toContain("FauxFilter");
  });

  it("returns deduped shade options", async () => {
    const req = new NextRequest("http://localhost/api/shades?productId=10");
    const response = await getShadesRoute(req);
    const payload = await response.json();

    expect(payload.data).toHaveLength(2);
    expect(payload.data[0].displayName).toBe("2.5 Nougat");
  });
});
