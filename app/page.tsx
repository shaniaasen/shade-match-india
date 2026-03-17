import { ShadeSearchCard } from "@/components/search/shade-search-card";
import { SiteShell } from "@/components/layout/site-shell";
import { HeroSection } from "@/components/sections/hero-section";

export default function HomePage() {
  return (
    <SiteShell>
      <div className="space-y-6">
        <HeroSection />
        <ShadeSearchCard />
        <section
          id="results-note"
          className="rounded-2xl border border-blush-200 bg-white p-5 shadow-glow"
        >
          <h2 className="hero-serif text-xl font-semibold text-cocoa-900">
            Why these matches?
          </h2>
          <p className="mt-1 text-sm text-cocoa-700">
            We compare depth, undertone, finish, and coverage to rank
            alternatives. Shade previews are curated approximations for easier
            browsing.
          </p>
        </section>
      </div>
    </SiteShell>
  );
}
