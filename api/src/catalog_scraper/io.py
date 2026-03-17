from __future__ import annotations

import csv
import json
from pathlib import Path
from typing import Iterable

from catalog_scraper.models import CrawlEvent, ExtractionDiagnostics, RawCatalogRecord


def ensure_output_dir(path: str) -> Path:
    output_dir = Path(path)
    output_dir.mkdir(parents=True, exist_ok=True)
    return output_dir


def load_existing_keys(jsonl_path: Path) -> set[str]:
    if not jsonl_path.exists():
        return set()

    keys: set[str] = set()
    with jsonl_path.open("r", encoding="utf-8") as handle:
        for line in handle:
            line = line.strip()
            if not line:
                continue
            try:
                row = json.loads(line)
            except json.JSONDecodeError:
                continue
            if not isinstance(row, dict):
                continue
            key = build_record_key_from_row(row)
            keys.add(key)
    return keys


def build_record_key(record: RawCatalogRecord) -> str:
    return "|".join(
        [
            record.retailer,
            record.source_url,
            record.product_name or "",
            record.variant_name or "",
        ]
    )


def build_record_key_from_row(row: dict[str, object]) -> str:
    retailer = str(row.get("retailer") or "")
    source_url = str(row.get("source_url") or "")
    product_name = str(row.get("product_name") or "")
    variant_name = str(row.get("variant_name") or "")
    return "|".join([retailer, source_url, product_name, variant_name])


def write_raw_records(
    output_dir: Path,
    records: Iterable[RawCatalogRecord],
    append: bool,
) -> dict[str, Path]:
    records_list = list(records)

    jsonl_path = output_dir / "raw_products.jsonl"
    json_path = output_dir / "raw_products.json"
    csv_path = output_dir / "raw_products.csv"

    if append:
        mode = "a"
    else:
        mode = "w"

    with jsonl_path.open(mode, encoding="utf-8") as handle:
        for record in records_list:
            handle.write(json.dumps(record.to_dict(), ensure_ascii=False) + "\n")

    json_rows = [record.to_dict() for record in records_list]
    with json_path.open("w", encoding="utf-8") as handle:
        json.dump(json_rows, handle, ensure_ascii=False, indent=2)

    fieldnames = [
        "retailer",
        "source_url",
        "brand_name",
        "category",
        "product_name",
        "variant_name",
        "product_image_url",
        "shade_swatch_image_url",
        "shade_swatch_hex",
        "price",
        "currency",
        "finish_text",
        "texture_text",
        "coverage_text",
        "format_text",
        "scraped_at",
    ]
    with csv_path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()
        for record in records_list:
            row = record.to_dict()
            writer.writerow({key: row.get(key) for key in fieldnames})

    for retailer in sorted({record.retailer for record in records_list}):
        retailer_path = output_dir / f"raw_products_{retailer.lower()}.jsonl"
        with retailer_path.open("w", encoding="utf-8") as handle:
            for record in records_list:
                if record.retailer != retailer:
                    continue
                handle.write(json.dumps(record.to_dict(), ensure_ascii=False) + "\n")

    return {
        "jsonl": jsonl_path,
        "json": json_path,
        "csv": csv_path,
    }


def write_logs(output_dir: Path, events: Iterable[CrawlEvent], errors: list[str]) -> dict[str, Path]:
    crawl_log = output_dir / "crawl_log.jsonl"
    error_log = output_dir / "crawl_errors.log"

    with crawl_log.open("w", encoding="utf-8") as handle:
        for event in events:
            handle.write(json.dumps(event.to_dict(), ensure_ascii=False) + "\n")

    with error_log.open("w", encoding="utf-8") as handle:
        for line in errors:
            handle.write(line + "\n")

    return {"crawl_log": crawl_log, "error_log": error_log}


def write_mismatches(output_dir: Path, mismatches: Iterable[ExtractionDiagnostics]) -> Path:
    mismatch_path = output_dir / "invalid_extractions.jsonl"
    with mismatch_path.open("w", encoding="utf-8") as handle:
        for item in mismatches:
            handle.write(json.dumps(item.to_dict(), ensure_ascii=False) + "\n")
    return mismatch_path
