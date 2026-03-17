import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { resolveDisplayName } from "@/lib/catalog/options";
import { getShadesByProduct } from "@/lib/db/queries";

export async function GET(request: NextRequest) {
  const productId = request.nextUrl.searchParams.get("productId");

  if (!productId) {
    return NextResponse.json(
      { error: "productId is required" },
      { status: 400 }
    );
  }

  const shades = await getShadesByProduct(productId);
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { category: true }
  });
  const byName = new Map<
    string,
    {
      id: string;
      displayName: string;
      name: string;
      category: string | null;
      colorFamily: string | null;
      undertone: string;
      depthBand: string | null;
      normalizedDepth: number;
      swatchHex: string | null;
    }
  >();

  const shadeKey = (value: string) =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "")
      .trim();

  for (const shade of shades) {
    const displayName = resolveDisplayName(shade.displayName, shade.name);
    const key = shadeKey(displayName);
    const candidate = {
      id: shade.id,
      displayName,
      name: shade.name,
      category: product?.category ?? null,
      colorFamily: shade.colorFamily ?? null,
      undertone: shade.undertone,
      depthBand: shade.depthBand,
      normalizedDepth: shade.normalizedDepth,
      swatchHex: shade.hexApprox
    };
    const existing = byName.get(key);

    if (!existing) {
      byName.set(key, candidate);
      continue;
    }

    const existingScore = Number(Boolean(existing.swatchHex));
    const candidateScore = Number(Boolean(candidate.swatchHex));
    if (candidateScore > existingScore) {
      byName.set(key, candidate);
    }
  }

  const data = [...byName.values()].sort(
    (a, b) =>
      a.normalizedDepth - b.normalizedDepth ||
      a.displayName.localeCompare(b.displayName, "en")
  );

  return NextResponse.json({ data });
}
