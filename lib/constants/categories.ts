export const CATEGORY_OPTIONS = [
  { value: "FOUNDATION", label: "Foundation" },
  { value: "CONCEALER", label: "Concealer" },
  { value: "LIPSTICK", label: "Lipstick" },
  { value: "LIP_LINER", label: "Lip Liner" },
  { value: "BLUSH", label: "Blush" },
  { value: "COLOUR_CORRECTOR", label: "Colour Corrector" },
  { value: "COMPACT", label: "Compact" }
] as const;

export type CategoryValue = (typeof CATEGORY_OPTIONS)[number]["value"];

export const CATEGORY_LABELS: Record<CategoryValue, string> =
  Object.fromEntries(
    CATEGORY_OPTIONS.map((item) => [item.value, item.label])
  ) as Record<CategoryValue, string>;

export const COMPLEXION_CATEGORIES: CategoryValue[] = [
  "FOUNDATION",
  "CONCEALER",
  "COMPACT",
  "COLOUR_CORRECTOR"
];
