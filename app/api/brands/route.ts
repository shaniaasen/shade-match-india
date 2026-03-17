import { Category } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import {
  dedupeAndSortOptions,
  resolveDisplayName
} from "@/lib/catalog/options";
import { getBrands } from "@/lib/db/queries";

export async function GET(request: NextRequest) {
  const categoryParam = request.nextUrl.searchParams.get("category");
  const category =
    categoryParam && Object.values(Category).includes(categoryParam as Category)
      ? (categoryParam as Category)
      : undefined;

  const brands = await getBrands(category);
  const data = dedupeAndSortOptions(
    brands.map((brand) => ({
      id: brand.id,
      name: resolveDisplayName(brand.name, brand.slug)
    }))
  );

  return NextResponse.json({ data });
}
