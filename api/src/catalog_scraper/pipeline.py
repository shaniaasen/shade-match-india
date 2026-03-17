from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

from catalog_scraper.config import LISTING_SEEDS, SUPPORTED_CATEGORIES, SUPPORTED_RETAILERS
from catalog_scraper.extract import (
    PRODUCT_EXTRACT_SCHEMA,
    extract_validated_raw_records,
    to_product_extract,
)
from catalog_scraper.firecrawl_client import FirecrawlClient, FirecrawlClientError
from catalog_scraper.io import (
    build_record_key,
    ensure_output_dir,
    load_existing_keys,
    write_mismatches,
    write_logs,
    write_raw_records,
)
from catalog_scraper.models import (
    CrawlEvent,
    ExtractionDiagnostics,
    ProductPageExtract,
    RawCatalogRecord,
    TargetSpec,
)


@dataclass(frozen=True)
class PipelineOptions:
    output_dir: str
    append: bool
    dry_run: bool
    fixture_path: str | None


@dataclass(frozen=True)
class PipelineResult:
    records_written: int
    output_files: dict[str, Path]
    log_files: dict[str, Path]
    stats: dict[str, int]


class EmptyExtractionError(RuntimeError):
    """Raised when scrape succeeds but no extractable product payload is returned."""


def _normalized_set(items: list[str], allowed: tuple[str, ...]) -> list[str]:
    allowed_set = {entry.lower() for entry in allowed}
    deduped = []
    for item in items:
        value = item.strip().lower()
        if value and value in allowed_set and value not in deduped:
            deduped.append(value)
    return deduped


def _brand_allowed(brand: str | None, wanted: list[str]) -> bool:
    if not wanted:
        return True
    if not brand:
        return False
    normalized = brand.strip().lower()
    return any(target in normalized for target in wanted)


def _listing_seeds_for_target(target: TargetSpec) -> list[tuple[str, str, str]]:
    rows: list[tuple[str, str, str]] = []
    wanted_retailers = {value.upper() for value in target.retailers}
    wanted_categories = {value.lower() for value in target.categories}
    for seed in LISTING_SEEDS:
        if seed.retailer.upper() not in wanted_retailers:
            continue
        if seed.category.lower() not in wanted_categories:
            continue
        rows.append((seed.retailer, seed.category.lower(), seed.url))
    return rows


def _read_fixture_pages(path: str) -> list[ProductPageExtract]:
    payload = json.loads(Path(path).read_text(encoding="utf-8"))
    if not isinstance(payload, list):
        raise ValueError("fixture file must be a JSON array of product page extracts")

    pages: list[ProductPageExtract] = []
    for row in payload:
        if not isinstance(row, dict):
            continue
        pages.append(to_product_extract(row))
    return pages


def run_pipeline(target: TargetSpec, options: PipelineOptions) -> PipelineResult:
    events: list[CrawlEvent] = []
    errors: list[str] = []
    raw_records: list[RawCatalogRecord] = []
    mismatches: list[ExtractionDiagnostics] = []

    retailers = _normalized_set(target.retailers, SUPPORTED_RETAILERS)
    categories = _normalized_set(target.categories, SUPPORTED_CATEGORIES)
    brands = [item.strip().lower() for item in target.brands if item.strip()]

    if not retailers or not categories:
        raise ValueError("At least one supported retailer and category is required")

    output_dir = ensure_output_dir(options.output_dir)
    existing_keys = (
        load_existing_keys(output_dir / "raw_products.jsonl") if options.append else set()
    )

    stats = {
        "listing_pages_processed": 0,
        "product_urls_found": 0,
        "product_pages_scraped": 0,
        "records_extracted": 0,
        "records_skipped_existing": 0,
        "records_missing_variant": 0,
        "pages_missing_shades": 0,
        "pages_missing_swatches": 0,
        "pages_mismatched": 0,
        "errors": 0,
    }

    pages: list[ProductPageExtract] = []

    if options.fixture_path:
        events.append(
            CrawlEvent(
                level="info",
                stage="startup",
                message="running in fixture mode (no live Firecrawl requests)",
            )
        )
        pages = _read_fixture_pages(options.fixture_path)
        events.append(
            CrawlEvent(
                level="info",
                stage="fixture",
                message=f"loaded fixture pages: {len(pages)}",
            )
        )
    else:
        events.append(
            CrawlEvent(
                level="info",
                stage="startup",
                message="running in live Firecrawl mode",
            )
        )
        client = FirecrawlClient.from_env()
        listing_rows = _listing_seeds_for_target(
            TargetSpec(
                retailers=retailers,
                categories=categories,
                brands=brands,
                max_products_per_listing=target.max_products_per_listing,
            )
        )

        for retailer, category, listing_url in listing_rows:
            stats["listing_pages_processed"] += 1
            events.append(
                CrawlEvent(
                    level="info",
                    stage="discover-listing",
                    message="processing listing page",
                    retailer=retailer,
                    category=category,
                    url=listing_url,
                )
            )
            try:
                urls = client.map_urls(listing_url, limit=target.max_products_per_listing)
            except FirecrawlClientError as exc:
                stats["errors"] += 1
                errors.append(f"map failed retailer={retailer} url={listing_url} err={exc}")
                continue

            stats["product_urls_found"] += len(urls)
            for product_url in urls[: target.max_products_per_listing]:
                try:
                    scraped = client.scrape_product_page(product_url, PRODUCT_EXTRACT_SCHEMA)
                except FirecrawlClientError as exc:
                    stats["errors"] += 1
                    errors.append(
                        f"scrape failed retailer={retailer} url={product_url} err={exc}"
                    )
                    continue

                stats["product_pages_scraped"] += 1
                pages.append(
                    ProductPageExtract(
                        retailer=retailer,
                        source_url=product_url,
                        extracted=(scraped.get("data", {}) or {}).get("extract", {}),
                        raw_response=scraped,
                    )
                )

    for page in pages:
        extracted_brand = page.extracted.get("brand")
        if isinstance(extracted_brand, str) and not _brand_allowed(extracted_brand, brands):
            continue

        records, diagnostics = extract_validated_raw_records(page)
        if page.extracted == {}:
            stats["errors"] += 1
            errors.append(f"empty extraction result retailer={page.retailer} url={page.source_url}")
            raise EmptyExtractionError(
                f"Firecrawl scrape returned empty extraction payload for {page.source_url}"
            )
        if not records:
            if diagnostics.is_valid:
                stats["pages_missing_shades"] += 1
            else:
                mismatches.append(diagnostics)
                stats["pages_mismatched"] += 1
                events.append(
                    CrawlEvent(
                        level="warning",
                        stage="validation",
                        message=f"extraction mismatch: {diagnostics.mismatch_reason}",
                        retailer=page.retailer,
                        url=page.source_url,
                    )
                )
            events.append(
                CrawlEvent(
                    level="warning",
                    stage="extract",
                    message="no extractable records",
                    retailer=page.retailer,
                    url=page.source_url,
                )
            )
            continue

        if all(record.variant_name is None for record in records):
            stats["pages_missing_shades"] += 1

        if all(not record.shade_swatch_hex and not record.shade_swatch_image_url for record in records):
            stats["pages_missing_swatches"] += 1

        for record in records:
            key = build_record_key(record)
            if key in existing_keys:
                stats["records_skipped_existing"] += 1
                continue
            if record.variant_name is None:
                stats["records_missing_variant"] += 1
            raw_records.append(record)
            existing_keys.add(key)

    stats["records_extracted"] = len(raw_records)

    if options.dry_run:
        events.append(CrawlEvent(level="info", stage="dry-run", message="no files written"))
        output_files: dict[str, Path] = {}
    else:
        output_files = write_raw_records(output_dir, raw_records, append=options.append)

    log_files = write_logs(output_dir, events, errors)
    write_mismatches(output_dir, mismatches)

    return PipelineResult(
        records_written=len(raw_records),
        output_files=output_files,
        log_files=log_files,
        stats=stats,
    )
