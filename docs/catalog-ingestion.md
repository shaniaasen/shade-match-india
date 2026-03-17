# Catalog Ingestion Pipeline

This pipeline is intentionally separated into three layers:

1. Raw ingestion rows (`CatalogRawRecord`)
2. Normalized rows (`CatalogNormalizedRecord`)
3. Curated app data (`Brand`, `Product`, `Shade`, `ProductListing`)

The live app recommendation routes still read from curated app tables only.
Foundation, concealer, and lipstick are now category-specific ingestion
rollouts, so category filtering should be set to `FOUNDATION`, `CONCEALER`, or
`LIPSTICK` during ingest/review/promote.

## Safety model

- Retailer connectors are adapter-based and source-specific.
- Live scraping connectors are stubs by default.
- Ingestion is driven by local snapshot files (`--input`) unless official access is added later.
- Brand-level source priority controls which retailer wins during duplicate merge.

## Brand source priority

Configured centrally in:

- [source-priority.ts](/Users/shaniaasen/shade-match-india/lib/ingestion/source-priority.ts)

Current primary source rules:

- Fenty Beauty -> Tira
- Nykaa Cosmetics -> Nykaa
- Rare Beauty -> Sephora India
- MARS -> Nykaa
- Kay Beauty -> Nykaa
- L'Oreal Paris -> Nykaa
- M.A.C -> Nykaa
- Maybelline New York -> Nykaa
- TIRTIR -> Tira
- Huda Beauty -> Tira
- Faces Canada -> Nykaa
- KIKO Milano -> Tira
- Charlotte Tilbury -> Nykaa
- e.l.f. Cosmetics -> Nykaa

## CLI workflow

1. Ingest local snapshot into raw+normalized:

```bash
pnpm catalog:ingest --source NYKAA --category FOUNDATION --input data/ingestion/nykaa-snapshot.json
```

2. Review queue:

```bash
pnpm catalog:review --status PENDING --source NYKAA --category FOUNDATION
```

3. Approve records:

```bash
pnpm catalog:review --approve <id1>,<id2> --note "verified manually"
```

4. Promote approved records into curated tables:

```bash
pnpm catalog:promote --source NYKAA --category FOUNDATION --dry-run
pnpm catalog:promote --source NYKAA --category FOUNDATION
```

## Example raw record

```json
{
  "sourceRetailer": "NYKAA",
  "sourceUrl": "https://www.nykaa.com/...",
  "rawBrandName": "Nykaa",
  "rawProductName": "SKINgenius Sculpting & Hydrating Dewy Foundation",
  "rawCategory": "Foundation",
  "rawShadeName": "True Tan 04",
  "price": 389,
  "currency": "INR",
  "imageUrl": "https://cdn....jpg",
  "description": "Hydrating dewy medium coverage foundation"
}
```

## Example normalized record

```json
{
  "normalizedBrandName": "Nykaa",
  "normalizedBrandSlug": "nykaa",
  "normalizedProductName": "SKINgenius Sculpting & Hydrating Dewy Foundation",
  "normalizedProductSlug": "skingenius-sculpting-hydrating-dewy-foundation",
  "normalizedCategory": "FOUNDATION",
  "normalizedShadeName": "True Tan 04",
  "normalizedShadeCode": "04",
  "inferredUndertone": "WARM",
  "inferredDepthNumber": 8,
  "inferredDepthBand": "TAN",
  "finish": "DEWY",
  "coverage": "MEDIUM",
  "duplicateProductKey": "nykaa:skingenius-sculpting-hydrating-dewy-foundation:FOUNDATION",
  "duplicateShadeKey": "nykaa:skingenius-sculpting-hydrating-dewy-foundation:FOUNDATION:truetan04",
  "sourceConfidence": 0.9
}
```

## Promotion behavior

- Only `APPROVED` normalized rows are promoted.
- Promotion upserts into curated tables (`Brand`, `Product`, `Shade`) and creates/upserts `ProductListing`.
- Promotion writes back `curatedProductId` and `curatedShadeId` on the normalized row for traceability.
- Duplicate cross-source rows are grouped by normalized duplicate keys and resolved by brand source-priority.
- Promotion audit fields on normalized records include:
- `winnerSourceRetailer`
- `usedPrimarySource`
- `conflictNote`
- `promotedAt`
- `promotionDecision`
