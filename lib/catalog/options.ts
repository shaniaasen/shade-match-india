export interface OptionItem {
  id: string;
  name: string;
}

export function dedupeAndSortOptions<T extends OptionItem>(items: T[]): T[] {
  const byId = new Map<string, T>();

  for (const item of items) {
    if (!byId.has(item.id)) {
      byId.set(item.id, item);
    }
  }

  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name, "en"));
}

export function slugToLabel(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function resolveDisplayName(
  name?: string | null,
  slug?: string | null
): string {
  const normalizedName = name?.trim();
  if (normalizedName) return normalizedName;

  const normalizedSlug = slug?.trim();
  if (normalizedSlug) return slugToLabel(normalizedSlug);

  return "Unnamed";
}
