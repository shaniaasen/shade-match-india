export function HeroSection() {
  return (
    <header className="relative overflow-hidden rounded-3xl border border-blush-200 bg-gradient-to-br from-[#fff7fa] via-[#fff3ef] to-[#f5e8ef] p-6 shadow-petal md:p-10">
      <div className="pointer-events-none absolute -left-16 top-8 h-44 w-44 rounded-full bg-white/60 blur-3xl" />
      <div className="pointer-events-none absolute -right-10 top-0 h-52 w-52 rounded-full bg-mauve-100/80 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 right-1/3 h-48 w-48 rounded-full bg-blush-100/90 blur-3xl" />

      <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="max-w-2xl">
          <p className="mb-3 inline-flex rounded-full border border-blush-200 bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-mauve-500">
            ShadeMatch India
          </p>
          <h1 className="hero-serif text-4xl font-semibold leading-[1.05] text-cocoa-900 md:text-6xl">
            Discover your dream shade match across India&apos;s beauty icons.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-cocoa-700 md:text-base">
            Start with a shade you already love. We map it to polished
            alternatives across trusted brands, with swatches and confidence-led
            guidance designed for Indian skin tones.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#matcher"
              className="rounded-full bg-berry-500 px-5 py-2.5 text-sm font-semibold text-white shadow-petal transition hover:bg-berry-600"
            >
              Start Matching
            </a>
            <a
              href="#results-note"
              className="text-cocoa-800 rounded-full border border-blush-200 bg-white/85 px-5 py-2.5 text-sm font-semibold transition hover:bg-blush-50"
            >
              See How It Works
            </a>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-full border border-blush-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-cocoa-700">
              Curated brand catalogs
            </span>
            <span className="rounded-full border border-blush-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-cocoa-700">
              Shade swatches included
            </span>
            <span className="rounded-full border border-blush-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-cocoa-700">
              No live scraping
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-blush-200 bg-white/85 p-4 shadow-glow backdrop-blur">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-mauve-500">
                Top Match
              </p>
              <p className="mt-1 text-sm font-semibold text-cocoa-900">
                Rosy Nude Edit
              </p>
              <div className="mt-3 flex gap-2">
                <span className="h-7 w-7 rounded-full border border-black/10 bg-[#c28d85]" />
                <span className="h-7 w-7 rounded-full border border-black/10 bg-[#ad6f6a]" />
                <span className="h-7 w-7 rounded-full border border-black/10 bg-[#8a4f5d]" />
              </div>
            </div>

            <div className="translate-y-6 rounded-2xl border border-blush-200 bg-white/80 p-4 shadow-glow backdrop-blur">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-mauve-500">
                Finish Finder
              </p>
              <div className="mt-2 space-y-2">
                <div className="h-2 rounded-full bg-gradient-to-r from-[#f7d5d9] to-[#b46f78]" />
                <div className="h-2 rounded-full bg-gradient-to-r from-[#e8b9a9] to-[#8a4a3f]" />
                <div className="h-2 rounded-full bg-gradient-to-r from-[#f3d8cf] to-[#6d3d36]" />
              </div>
            </div>

            <div className="relative -mt-2 rounded-2xl border border-blush-200 bg-gradient-to-br from-white/90 to-blush-50/80 p-4 shadow-petal">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-mauve-500">
                Shade Story
              </p>
              <p className="mt-1 text-sm font-semibold text-cocoa-900">
                Warm Tan, Soft Matte
              </p>
              <div className="mt-3 h-10 rounded-xl bg-gradient-to-r from-[#c28f73] via-[#9f674f] to-[#734638]" />
            </div>

            <div className="rounded-2xl border border-blush-200 bg-white/80 p-4 shadow-glow backdrop-blur">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-mauve-500">
                Beauty Notes
              </p>
              <p className="text-cocoa-800 mt-1 text-sm">
                Swatches are curated previews for faster shortlist decisions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
