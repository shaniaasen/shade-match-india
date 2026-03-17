from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from catalog_scraper.firecrawl_client import FirecrawlClientError
from catalog_scraper.pipeline import PipelineOptions, run_pipeline
from catalog_scraper.pipeline import EmptyExtractionError
from catalog_scraper.models import TargetSpec


def _csv_arg(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Raw beauty catalog scraper (Firecrawl-first)")
    parser.add_argument(
        "--retailers",
        default="NYKAA,TIRA,SEPHORA_INDIA",
        help="comma-separated retailers",
    )
    parser.add_argument(
        "--categories",
        default="foundation,concealer,lipstick,blush",
        help="comma-separated categories",
    )
    parser.add_argument(
        "--brands",
        default="",
        help="optional comma-separated brand filters",
    )
    parser.add_argument(
        "--max-products-per-listing",
        type=int,
        default=25,
        help="per-listing URL discovery cap",
    )
    parser.add_argument(
        "--output-dir",
        default="api/data/raw_catalog/latest",
        help="directory for raw output files",
    )
    parser.add_argument(
        "--fixture-path",
        default="",
        help="optional fixture JSON file for non-live runs",
    )
    parser.add_argument("--append", action="store_true", help="append against existing jsonl")
    parser.add_argument("--dry-run", action="store_true", help="run extraction without writing output")
    return parser


def main() -> None:
    parser = build_parser()
    args = parser.parse_args()

    target = TargetSpec(
        retailers=_csv_arg(args.retailers),
        categories=_csv_arg(args.categories),
        brands=[item.lower() for item in _csv_arg(args.brands)],
        max_products_per_listing=max(1, args.max_products_per_listing),
    )

    mode = "fixture" if args.fixture_path else "live"
    print(f"[catalog-scrape] startup mode: {mode}")

    try:
        result = run_pipeline(
            target=target,
            options=PipelineOptions(
                output_dir=args.output_dir,
                append=args.append,
                dry_run=args.dry_run,
                fixture_path=args.fixture_path or None,
            ),
        )
    except FirecrawlClientError as exc:
        print(f"[catalog-scrape] firecrawl error: {exc}", file=sys.stderr)
        raise SystemExit(2) from exc
    except EmptyExtractionError as exc:
        print(f"[catalog-scrape] empty extraction: {exc}", file=sys.stderr)
        raise SystemExit(3) from exc
    except ValueError as exc:
        print(f"[catalog-scrape] invalid configuration: {exc}", file=sys.stderr)
        raise SystemExit(4) from exc

    summary = {
        "records_written": result.records_written,
        "output_files": {k: str(v) for k, v in result.output_files.items()},
        "log_files": {k: str(v) for k, v in result.log_files.items()},
        "stats": result.stats,
    }

    output_path = Path(args.output_dir) / "run_summary.json"
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")

    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
