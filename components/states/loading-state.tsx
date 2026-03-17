export function LoadingState({ label }: { label: string }) {
  return (
    <div className="rounded-2xl border border-blush-200 bg-white p-5 shadow-glow">
      <p className="mb-4 text-sm text-cocoa-700">{label}</p>
      <div className="grid gap-3 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-24 animate-pulse rounded-xl bg-gradient-to-r from-blush-100 via-mauve-100 to-blush-100"
            aria-hidden="true"
          />
        ))}
      </div>
    </div>
  );
}
