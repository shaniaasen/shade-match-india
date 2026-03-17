import { Category } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

function canonicalProductKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "");
}

export async function getBrands(category?: Category) {
  return prisma.brand.findMany({
    where: {
      availableInIndia: true,
      products: category
        ? {
            some: {
              category,
              isActive: true
            }
          }
        : undefined
    },
    select: {
      id: true,
      name: true,
      slug: true
    },
    orderBy: { name: "asc" }
  });
}

export async function getProducts(brandId?: string, category?: Category) {
  const rows = await prisma.product.findMany({
    where: {
      isActive: true,
      brandId,
      category
    },
    select: {
      id: true,
      name: true,
      slug: true,
      _count: {
        select: {
          shades: true
        }
      }
    },
    orderBy: [{ name: "asc" }]
  });

  const byCanonicalName = new Map<string, (typeof rows)[number]>();
  for (const row of rows) {
    const key = canonicalProductKey(row.name);
    const existing = byCanonicalName.get(key);
    if (!existing) {
      byCanonicalName.set(key, row);
      continue;
    }

    // Prefer the richer canonical product record when duplicate names exist.
    if (row._count.shades > existing._count.shades) {
      byCanonicalName.set(key, row);
    }
  }

  return [...byCanonicalName.values()]
    .map((row) => ({ id: row.id, name: row.name, slug: row.slug }))
    .sort((a, b) => a.name.localeCompare(b.name, "en"));
}

export async function getShadesByProduct(productId: string) {
  const sourceProduct = await prisma.product.findUnique({
    where: { id: productId },
    select: {
      id: true,
      name: true,
      brandId: true,
      category: true
    }
  });
  if (!sourceProduct) return [];

  const peerProducts = await prisma.product.findMany({
    where: {
      isActive: true,
      brandId: sourceProduct.brandId,
      category: sourceProduct.category
    },
    select: {
      id: true,
      name: true
    }
  });

  const canonicalKey = canonicalProductKey(sourceProduct.name);
  const canonicalProductIds = peerProducts
    .filter((product) => canonicalProductKey(product.name) === canonicalKey)
    .map((product) => product.id);

  return prisma.shade.findMany({
    where: {
      productId: {
        in: canonicalProductIds.length > 0 ? canonicalProductIds : [productId]
      },
      isDiscontinued: false
    },
    select: {
      id: true,
      name: true,
      displayName: true,
      undertone: true,
      depthBand: true,
      normalizedDepth: true,
      hexApprox: true,
      colorFamily: true
    },
    orderBy: {
      normalizedDepth: "asc"
    }
  });
}
