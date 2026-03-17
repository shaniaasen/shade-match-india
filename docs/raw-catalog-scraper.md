# Raw Catalog Scraper (Python, Firecrawl-first)

This pipeline is **raw-data only**. It does not write to app catalog tables.

## Safety boundaries

- Uses Firecrawl API for live discovery/scraping when `FIRECRAWL_API_KEY` is provided.
- If key is unavailable, run fixture mode for schema/output verification.
- Output is written to local files only.

## Stages

1. Listing discovery (`LISTING_SEEDS` by retailer + category)
2. Product URL discovery (`/map`)
3. Product page scraping (`/scrape` with extraction schema)
4. Raw record extraction (one record per variant/shade where available)
5. Local output writing (`jsonl`, `json`, `csv`, logs)

## CLI

Fixture-mode sample run:

```bash
cd api
. .venv/bin/activate
catalog-scrape \
  --retailers NYKAA,TIRA,SEPHORA_INDIA \
  --categories blush \
  --fixture-path fixtures/firecrawl_product_pages.sample.json \
  --output-dir data/raw_catalog/sample_run
```

Live verification run for a single URL:

```bash
cd api
. .venv/bin/activate
export FIRECRAWL_API_KEY=...
catalog-scrape-verify-live \
  --retailer NYKAA \
  --url "https://www.nykaa.com/nykaa-skingenius-sculpting-hydrating-dewy-foundation/p/13007643" \
  --output-dir data/raw_catalog/live_verify
```

Live run (requires Firecrawl API key):

```bash
cd api
. .venv/bin/activate
export FIRECRAWL_API_KEY=... \
catalog-scrape \
  --retailers NYKAA \
  --categories foundation,concealer \
  --brands "kay beauty,nykaa" \
  --max-products-per-listing 30 \
  --output-dir data/raw_catalog/live_$(date +%Y%m%d_%H%M)
```

## Output files

- `raw_products.jsonl`
- `raw_products.json`
- `raw_products.csv`
- `raw_products_<retailer>.jsonl`
- `crawl_log.jsonl`
- `crawl_errors.log`
- `run_summary.json`

## Failure modes

- Missing key: explicit startup error from `FirecrawlClient.from_env()`
- Invalid key: explicit `401 Unauthorized` request error
- Request failure: explicit Firecrawl HTTP/network error in CLI output and log
- Empty extraction: explicit extraction error and non-zero exit code

## Traceability fields per row

- `retailer`
- `source_url`
- `scraped_at`
- `raw_payload`
- `raw_fragment`

These fields are kept for debugging/normalization audit.
