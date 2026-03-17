type ConfidenceBadgeProps = {
  label: string;
  score: number;
};

const CLASS_BY_LABEL: Record<string, string> = {
  "Excellent Match": "bg-emerald-50 text-emerald-800 ring-emerald-200",
  "Strong Match": "bg-mauve-100 text-cocoa-800 ring-mauve-200",
  "Close Match": "bg-amber-50 text-amber-800 ring-amber-200",
  "Usable Alternative": "bg-blush-100 text-cocoa-700 ring-blush-200"
};

export function ConfidenceBadge({ label, score }: ConfidenceBadgeProps) {
  const classes = CLASS_BY_LABEL[label] ?? CLASS_BY_LABEL["Usable Alternative"];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${classes}`}
    >
      {label} <span className="opacity-80">{score}</span>
    </span>
  );
}
