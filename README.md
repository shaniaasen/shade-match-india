# ShadeMatch India (Consumer MVP)

ShadeMatch India helps Indian users find practical shade alternatives across brands using curated catalog data and structured matching logic.

## MVP focus

- Consumer-facing shade matcher only (no admin UI/routes in this release).
- Category -> Brand -> Product -> Shade search flow.
- Ranked recommendations with confidence, explanation, finish, coverage, skin-type tags, and INR price snapshot.
- Recommendations always resolve to real target shade rows (`targetShadeId`, `targetShadeDisplayName`) from the target product.
- Foundation and concealer are the two strongest complexion categories in the current MVP.
- Foundation uses brand-aware code parsing and depth-band mapping.
- Concealer now uses brand-aware normalization plus use-case-aware matching (`skin match`, `brightening`, `highlighting`, `correcting-adjacent`).
- Curated seed catalog only. No runtime scraping.
- Foundation and concealer shades are now swatch-backed (`hexApprox`) and rendered visually in selector/results UI.

## Target users

- Users in India comparing shades across brands for medium, tan, deep, warm, neutral, olive, and golden skin tones.

## Category taxonomy (exact)

- Foundation
- Concealer
- Lipstick
- Lip Liner
- Blush Powder
- Blush Cream
- Colour Corrector
- Compact

## Supported brand universe (curated seed)

- Maybelline
- Kay Beauty
- MARS
- SUGAR
- Huda Beauty
- Swiss Beauty
- Nykaa
- L'Oreal Paris
- Lakme
- MAC
- TIRTIR
- Rare Beauty
- Fenty Beauty
- FAE Beauty
- Faces Canada

## Tech stack

- Next.js App Router + TypeScript
- Tailwind CSS
- Prisma + PostgreSQL
- Vitest for web tests
- Python workspace (`api/`) with `ruff`, `mypy`, `pytest` for compliance-safe connector stubs

## Architecture

- `app/`: pages + API routes
- `components/`: consumer search and recommendation UI
- `lib/db/`: Prisma client + query helpers
- `lib/recommendation-engine/`: pure scoring/ranking logic
- `lib/services/`: recommendation orchestration
- `lib/catalog/`: option dedupe and label normalization
- `lib/constants/`: category and scoring constants
- `lib/seed-data/`: reusable curated fixture fragments
- `prisma/`: schema, migration, and seed
- `tests/`: unit + integration-style API tests

## Data strategy

- Recommendation/search are driven by curated seeded catalog data.
- Product and shade options are deduplicated and sorted before display.
- Display labels always use clean names; slug fallback is title-cased only when needed.
- Seed includes expanded complexion and color-product coverage with richer, brand-specific foundation and concealer catalogs.
- Complexion swatches are generated deterministically from normalized depth + undertone at seed-time and stored in the DB.
- Catalog ingestion pipeline is available for raw retailer snapshots with explicit separation:
- raw source rows -> normalized review rows -> curated app data promotion.
- Live connector fetchers are intentionally stubbed unless official API/feed access is provided.
- Catalog promotion includes brand-level source-priority merge rules so duplicate retailer rows are not treated equally.

## Recommendation strategy

- Strict same-category matching.
- Complexion categories (`Foundation`, `Concealer`, `Compact`, `Colour Corrector`):
  - depth similarity
  - undertone similarity
  - finish similarity
  - coverage similarity
  - skin-type overlap
- Concealer adds use-case-aware scoring:
  - skin-match / spot concealing
  - under-eye brightening
  - highlighting
  - correction-adjacent handling
- Color categories (`Lipstick`, `Lip Liner`, `Blush Powder`, `Blush Cream`):
  - color-family similarity
  - intensity similarity
  - finish similarity
  - coverage/price tie-break

Confidence labels:

- Excellent Match
- Strong Match
- Close Match
- Usable Alternative

## Local setup

1. Copy env:

```bash
cp .env.example .env
```

2. Set `DATABASE_URL` in `.env`.
3. Install and bootstrap:

```bash
make setup
```

4. Apply migration:

```bash
pnpm prisma:migrate --name init
```

5. Seed curated catalog:

```bash
pnpm prisma:seed
```

6. Start app:

```bash
make dev
```

## Quality commands

Lint:

```bash
make lint
```

Tests:

```bash
make test
```

Build:

```bash
pnpm build
```

Catalog ingestion:

```bash
pnpm catalog:ingest --source NYKAA --category FOUNDATION --input data/ingestion/nykaa-snapshot.json
pnpm catalog:review --status PENDING --category FOUNDATION
pnpm catalog:promote --category FOUNDATION --dry-run
```

Raw retailer data collection (Python, Firecrawl-first):

```bash
cd api
. .venv/bin/activate
catalog-scrape --fixture-path fixtures/firecrawl_product_pages.sample.json --categories blush --output-dir data/raw_catalog/sample_run
```

See:

- [raw-catalog-scraper.md](/Users/shaniaasen/shade-match-india/docs/raw-catalog-scraper.md)

## API routes

- `GET /api/categories`
- `GET /api/brands?category=FOUNDATION`
- `GET /api/products?brandId=<id>&category=FOUNDATION`
- `GET /api/shades?productId=<id>`
- `POST /api/recommendations`

`POST /api/recommendations` payload:

```json
{
  "category": "FOUNDATION",
  "brandId": "...",
  "productId": "...",
  "shadeId": "..."
}
```

Response alternatives include:

- `targetShadeId`
- `targetShadeDisplayName`
- `brand`
- `product`
- confidence + explanation + listing metadata

## Known limitations

- Catalog is curated demo data, not full market inventory.
- Non-complexion recommendation quality remains intentionally simpler than the upgraded foundation and concealer pipelines.
- Price snapshots are seeded and not live-synced.
