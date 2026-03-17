export function EmptyState({
  title,
  description
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-blush-200 bg-white p-6 text-center shadow-glow">
      <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-gradient-to-br from-blush-100 to-mauve-100" />
      <h3 className="text-sm font-semibold text-cocoa-900">{title}</h3>
      <p className="mt-1 text-sm text-cocoa-700">{description}</p>
    </div>
  );
}
