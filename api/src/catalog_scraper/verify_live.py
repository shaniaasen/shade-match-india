from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from catalog_scraper.extract import (
    PRODUCT_EXTRACT_SCHEMA,
    extract_validated_raw_records,
)
from catalog_scraper.firecrawl_client import FirecrawlClient, FirecrawlClientError
from catalog_scraper.firecrawl_client import classify_error_kind
from catalog_scraper.io import ensure_output_dir, write_logs, write_mismatches, write_raw_records
from catalog_scraper.models import CrawlEvent, ProductPageExtract
from catalog_scraper.pipeline import EmptyExtractionError


def parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="Verify one live Firecrawl scrape end-to-end")
    p.add_argument("--retailer", required=True, help="NYKAA|TIRA|SEPHORA_INDIA")
    p.add_argument("--url", required=True, help="Product or listing URL to scrape")
    p.add_argument(
        "--output-dir",
        default="api/data/raw_catalog/live_verify",
        help="output directory for verification run",
    )
    p.add_argument(
        "--max-retries",
        type=int,
        default=2,
        help="retry count for transient request failures",
    )
    return p


def main() -> None:
    args = parser().parse_args()
    events: list[CrawlEvent] = [
        CrawlEvent(
            level="info",
            stage="startup",
            message="running in live Firecrawl mode (verification)",
            retailer=args.retailer,
            url=args.url,
        )
    ]
    errors: list[str] = []

    try:
        client = FirecrawlClient.from_env()
    except FirecrawlClientError as exc:
        print(f"[catalog-scrape-verify-live] missing/invalid setup: {exc}", file=sys.stderr)
        raise SystemExit(2) from exc

    retry_count = 0
    try:
        response, retry_count = client.scrape_product_page_with_retry(
            args.url, PRODUCT_EXTRACT_SCHEMA, max_retries=max(0, args.max_retries)
        )
    except FirecrawlClientError as exc:
        kind = classify_error_kind(str(exc))
        print(f"[catalog-scrape-verify-live] request failure ({kind}): {exc}", file=sys.stderr)
        raise SystemExit(3) from exc

    extracted = (response.get("data", {}) or {}).get("extract", {})
    if not isinstance(extracted, dict) or not extracted:
        raise SystemExit(
            "[catalog-scrape-verify-live] empty extraction result from Firecrawl"
        )

    page = ProductPageExtract(
        retailer=args.retailer,
        source_url=args.url,
        extracted=extracted,
        raw_response=response,
    )
    records, diagnostics = extract_validated_raw_records(page, retry_count=retry_count)
    if not diagnostics.is_valid:
        out_dir = ensure_output_dir(args.output_dir)
        write_mismatches(out_dir, [diagnostics])
        write_logs(out_dir, events, [f"validation mismatch: {diagnostics.mismatch_reason}"])
        print(
            json.dumps(
                {
                    "mode": "live",
                    "status": "validation_failed",
                    "reason": diagnostics.mismatch_reason,
                    "grounded_product_name": diagnostics.grounded_product_name,
                    "extracted_product_name": diagnostics.extracted_product_name,
                    "agreed_signals": diagnostics.agreed_signals,
                    "disagreed_signals": diagnostics.disagreed_signals,
                    "weak_signals": diagnostics.weak_signals,
                    "url_evidence_strength": diagnostics.url_evidence_strength,
                    "retry_count": retry_count,
                    "output_dir": str(out_dir),
                },
                indent=2,
            )
        )
        raise SystemExit(4)
    if not records:
        raise EmptyExtractionError(f"no raw records extracted from {args.url}")

    out_dir = ensure_output_dir(args.output_dir)
    output_files = write_raw_records(out_dir, records, append=False)
    log_files = write_logs(out_dir, events, errors)

    summary = {
        "records_written": len(records),
        "status": "matched",
        "output_files": {k: str(v) for k, v in output_files.items()},
        "log_files": {k: str(v) for k, v in log_files.items()},
        "mode": "live",
        "grounded_product_name": diagnostics.grounded_product_name,
        "grounded_source": diagnostics.grounded_source,
        "agreed_signals": diagnostics.agreed_signals,
        "disagreed_signals": diagnostics.disagreed_signals,
        "weak_signals": diagnostics.weak_signals,
        "url_evidence_strength": diagnostics.url_evidence_strength,
        "retry_count": retry_count,
    }
    summary_path = Path(args.output_dir) / "run_summary.json"
    summary_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
