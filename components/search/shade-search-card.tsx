"use client";

import { useEffect, useMemo, useState } from "react";
import {
  dedupeAndSortOptions,
  resolveDisplayName
} from "@/lib/catalog/options";
import { CATEGORY_OPTIONS, CategoryValue } from "@/lib/constants/categories";
import {
  applyBrandSelection,
  applyCategorySelection,
  applyProductSelection
} from "@/lib/search/selection";
import { RecommendationPanel } from "@/components/recommendations/recommendation-panel";
import { StepField } from "@/components/search/step-field";
import {
  ShadeSelector,
  VisualShadeOption
} from "@/components/search/shade-selector";
import { EmptyState } from "@/components/states/empty-state";
import { LoadingState } from "@/components/states/loading-state";

type Option = { id: string; name: string };
type ApiDataResponse<T> = { data: T[] };

type RecommendationsResponse = {
  selectedShade: {
    brand: string;
    product: string;
    shadeName: string;
    category?: string;
    colorFamily?: string | null;
    swatchHex?: string | null;
    undertone?: string;
    depthBand?: string | null;
    concealerUseCase?: string | null;
  };
  alternatives: Array<{
    targetShadeId: string;
    brand: string;
    product: string;
    targetShadeDisplayName: string;
    category?: string;
    colorFamily?: string | null;
    swatchHex?: string | null;
    confidenceScore: number;
    confidenceLabelText: string;
    explanation: string;
    finish: string;
    coverage: string;
    undertone?: string;
    depthBand?: string | null;
    concealerUseCase?: string | null;
    skinTypeTags: string[];
    noteTag: string;
    listing: {
      retailerName: string;
      productUrl: string;
      priceMrp: number;
      priceSale: number | null;
      currency: string;
    } | null;
  }>;
};

const STEP_LABELS = ["Category", "Brand", "Product", "Shade", "Results"];

function getStep(brandId: string, productId: string, shadeId: string): number {
  if (!brandId) return 1;
  if (!productId) return 2;
  if (!shadeId) return 3;
  return 4;
}

export function ShadeSearchCard() {
  const [category, setCategory] = useState<CategoryValue>("FOUNDATION");
  const [brands, setBrands] = useState<Option[]>([]);
  const [products, setProducts] = useState<Option[]>([]);
  const [shades, setShades] = useState<VisualShadeOption[]>([]);

  const [brandId, setBrandId] = useState<string>("");
  const [productId, setProductId] = useState<string>("");
  const [shadeId, setShadeId] = useState<string>("");

  const [loadingOptions, setLoadingOptions] = useState(false);
  const [loadingResults, setLoadingResults] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RecommendationsResponse | null>(null);

  const selectionState = { category, brandId, productId, shadeId };

  const clearAll = () => {
    setCategory("FOUNDATION");
    setBrandId("");
    setProductId("");
    setShadeId("");
    setProducts([]);
    setShades([]);
    setError(null);
    setResult(null);
  };

  useEffect(() => {
    const loadBrands = async () => {
      setLoadingOptions(true);
      const res = await fetch(`/api/brands?category=${category}`);
      const payload: ApiDataResponse<{
        id: string;
        name: string | null;
        slug: string;
      }> = await res.json();

      const options = payload.data.map((brand) => ({
        id: brand.id,
        name: resolveDisplayName(brand.name, brand.slug)
      }));
      setBrands(dedupeAndSortOptions(options));
      setLoadingOptions(false);
    };

    void loadBrands();
  }, [category]);

  useEffect(() => {
    if (!brandId) return;

    const loadProducts = async () => {
      setLoadingOptions(true);
      const res = await fetch(
        `/api/products?brandId=${brandId}&category=${category}`
      );
      const payload: ApiDataResponse<{
        id: string;
        name: string | null;
        slug: string;
      }> = await res.json();

      const options = payload.data.map((product) => ({
        id: product.id,
        name: resolveDisplayName(product.name, product.slug)
      }));
      setProducts(dedupeAndSortOptions(options));
      setLoadingOptions(false);
    };

    void loadProducts();
  }, [brandId, category]);

  useEffect(() => {
    if (!productId) return;

    const loadShades = async () => {
      setLoadingOptions(true);
      const res = await fetch(`/api/shades?productId=${productId}`);
      const payload: ApiDataResponse<{
        id: string;
        displayName: string | null;
        name: string;
        category?: string | null;
        colorFamily?: string | null;
        undertone?: string | null;
        depthBand?: string | null;
        normalizedDepth?: number;
        swatchHex?: string | null;
      }> = await res.json();

      const mapped = payload.data.map((shade) => ({
        id: shade.id,
        displayName: resolveDisplayName(shade.displayName, shade.name),
        category: shade.category ?? category,
        colorFamily: shade.colorFamily ?? null,
        undertone: shade.undertone ?? null,
        depthBand: shade.depthBand ?? null,
        normalizedDepth: shade.normalizedDepth ?? null,
        swatchHex: shade.swatchHex ?? null
      }));

      const byId = new Map<string, VisualShadeOption>();
      for (const shade of mapped) {
        if (!byId.has(shade.id)) byId.set(shade.id, shade);
      }
      setShades([...byId.values()]);
      setLoadingOptions(false);
    };

    void loadShades();
  }, [productId]);

  const canSearch = Boolean(category && brandId && productId && shadeId);
  const activeStep = getStep(brandId, productId, shadeId);

  const selectedBrandName = useMemo(
    () => brands.find((brand) => brand.id === brandId)?.name ?? "",
    [brands, brandId]
  );
  const selectedProductName = useMemo(
    () => products.find((product) => product.id === productId)?.name ?? "",
    [products, productId]
  );
  const selectedShadeName = useMemo(
    () => shades.find((shade) => shade.id === shadeId)?.displayName ?? "",
    [shades, shadeId]
  );

  const runSearch = async () => {
    if (!canSearch) return;
    setLoadingResults(true);
    setError(null);

    try {
      const res = await fetch("/api/recommendations", {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          category,
          brandId,
          productId,
          shadeId
        })
      });

      if (!res.ok) {
        const body = (await res.json()) as { error?: string };
        throw new Error(body.error ?? "Failed to fetch recommendations");
      }

      const payload: RecommendationsResponse = await res.json();
      setResult(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
      setResult(null);
    } finally {
      setLoadingResults(false);
    }
  };

  return (
    <section id="matcher" className="space-y-5">
      <div className="rounded-3xl border border-blush-200 bg-white/95 p-5 shadow-petal md:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="hero-serif text-2xl font-semibold text-cocoa-900">
              Guided Shade Matcher
            </h2>
            <p className="text-sm text-cocoa-700">
              Select your current shade and discover polished cross-brand
              matches.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-blush-100 px-3 py-1 text-xs font-semibold text-cocoa-700">
              Step {activeStep} of 5
            </span>
            <button
              type="button"
              onClick={clearAll}
              className="rounded-full border border-blush-200 px-3 py-1 text-xs font-medium text-cocoa-700 transition hover:bg-blush-50"
            >
              Reset
            </button>
          </div>
        </div>

        <ol className="mb-5 grid gap-2 text-xs text-cocoa-700 md:grid-cols-5">
          {STEP_LABELS.map((label, index) => {
            const step = index + 1;
            const active = step === activeStep;
            const done = step < activeStep;
            return (
              <li
                key={label}
                className={`rounded-xl border px-3 py-2 ${
                  active
                    ? "border-mauve-200 bg-mauve-100"
                    : done
                      ? "border-blush-200 bg-blush-100"
                      : "border-sand-200 bg-white"
                }`}
              >
                <span className="font-semibold">{step}.</span> {label}
              </li>
            );
          })}
        </ol>

        <div className="grid gap-3 md:grid-cols-2">
          <StepField
            step={1}
            label="Category"
            hint="Choose your product category first."
            active={activeStep === 1}
          >
            <select
              value={category}
              onChange={(event) => {
                const nextState = applyCategorySelection(
                  selectionState,
                  event.target.value
                );
                setCategory(nextState.category as CategoryValue);
                setBrandId(nextState.brandId);
                setProductId(nextState.productId);
                setShadeId(nextState.shadeId);
                setProducts([]);
                setShades([]);
                setError(null);
                setResult(null);
              }}
              className="w-full rounded-xl border border-sand-200 bg-white px-3 py-2 text-sm"
            >
              {CATEGORY_OPTIONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </StepField>

          <StepField
            step={2}
            label="Brand"
            hint="Filtered for selected category."
            active={activeStep === 2}
            disabled={!category}
          >
            <select
              value={brandId}
              onChange={(event) => {
                const nextState = applyBrandSelection(
                  selectionState,
                  event.target.value
                );
                setBrandId(nextState.brandId);
                setProductId(nextState.productId);
                setShadeId(nextState.shadeId);
                setProducts([]);
                setShades([]);
                setError(null);
                setResult(null);
              }}
              className="w-full rounded-xl border border-sand-200 bg-white px-3 py-2 text-sm"
            >
              <option value="">Select brand</option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </StepField>

          <StepField
            step={3}
            label="Product"
            hint="Only products from selected brand."
            active={activeStep === 3}
            disabled={!brandId}
          >
            <select
              value={productId}
              onChange={(event) => {
                const nextState = applyProductSelection(
                  selectionState,
                  event.target.value
                );
                setProductId(nextState.productId);
                setShadeId(nextState.shadeId);
                setShades([]);
                setError(null);
                setResult(null);
              }}
              className="w-full rounded-xl border border-sand-200 bg-white px-3 py-2 text-sm"
              disabled={!brandId}
            >
              <option value="">Select product</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
          </StepField>

          <StepField
            step={4}
            label="Shade"
            hint="Visual shade selector with swatches."
            active={activeStep >= 4}
            disabled={!productId}
          >
            <ShadeSelector
              shades={shades}
              selectedShadeId={shadeId}
              onSelect={setShadeId}
              disabled={!productId}
            />
          </StepField>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={runSearch}
            disabled={!canSearch || loadingResults}
            className="rounded-full bg-berry-500 px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:bg-berry-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loadingResults ? "Finding matches..." : "Find My Match"}
          </button>
          <p className="text-xs text-cocoa-700">
            {selectedBrandName && selectedProductName && selectedShadeName
              ? `${selectedBrandName} · ${selectedProductName} · ${selectedShadeName}`
              : "Complete all steps to view recommendations"}
            {loadingOptions ? " · Updating options..." : ""}
          </p>
        </div>
      </div>

      {loadingResults ? (
        <LoadingState label="Comparing undertone, depth, finish, and formula..." />
      ) : null}

      {!loadingResults && error ? (
        <div className="rounded-2xl border border-roseclay-300 bg-roseclay-100 p-4 text-sm text-cocoa-900">
          {error}
        </div>
      ) : null}

      {!loadingResults && !error && result ? (
        <RecommendationPanel result={result} />
      ) : null}

      {!loadingResults && !error && !result ? (
        <EmptyState
          title="Your matches will appear here"
          description="Select category, brand, product, and shade to see ranked alternatives."
        />
      ) : null}
    </section>
  );
}
