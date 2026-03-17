import { Category } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { resolveDisplayName } from "@/lib/catalog/options";
import { getProducts } from "@/lib/db/queries";

function optionNameKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .trim();
}

export async function GET(request: NextRequest) {
  const brandId = request.nextUrl.searchParams.get("brandId") ?? undefined;
  const categoryParam = request.nextUrl.searchParams.get("category");
  const category =
    categoryParam && Object.values(Category).includes(categoryParam as Category)
      ? (categoryParam as Category)
      : undefined;

  const products = await getProducts(brandId, category);
  const byName = new Map<string, { id: string; name: string }>();
  for (const product of products) {
    const name = resolveDisplayName(product.name, product.slug);
    const key = optionNameKey(name);
    if (!byName.has(key)) {
      byName.set(key, { id: product.id, name });
    }
  }

  const data = [...byName.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "en")
  );

  return NextResponse.json({ data });
}
