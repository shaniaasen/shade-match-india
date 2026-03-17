from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path
from typing import Any

from catalog_scraper.extract import PRODUCT_EXTRACT_SCHEMA, extract_validated_raw_records
from catalog_scraper.firecrawl_client import FirecrawlClient, FirecrawlClientError, classify_error_kind
from catalog_scraper.models import ProductPageExtract


FIXED_CASES: list[dict[str, str]] = [
    {
        "retailer": "SEPHORA_INDIA",
        "source_url": "https://sephora.in/product/rare-beauty-soft-pinch-liquid-blush-v-worth",
        "expected_brand": "Rare Beauty",
        "expected_product": "Soft Pinch Liquid Blush",
        "expected_category": "blush",
        "expected_variant": "Worth",
    },
    {
        "retailer": "SEPHORA_INDIA",
        "source_url": "https://sephora.in/product/rare-beauty-soft-pinch-liquid-blush-v-believe",
        "expected_brand": "Rare Beauty",
        "expected_product": "Soft Pinch Liquid Blush",
        "expected_category": "blush",
        "expected_variant": "Believe",
    },
    {
        "retailer": "NYKAA",
        "source_url": "https://www.nykaa.com/nykaa-skingenius-sculpting-hydrating-foundation/p/188754?productId=188754&pps=2&skuId=188756",
        "expected_brand": "Nykaa",
        "expected_product": "SkinGenius Sculpting & Hydrating Foundation",
        "expected_category": "foundation",
        "expected_variant": "Almond Beige 02",
    },
    {
        "retailer": "NYKAA",
        "source_url": "https://www.nykaa.com/nykaa-skingenius-sculpting-hydrating-foundation/p/188754?productId=188754&pps=2&skuId=188758",
        "expected_brand": "Nykaa",
        "expected_product": "SkinGenius Sculpting & Hydrating Foundation",
        "expected_category": "foundation",
        "expected_variant": "True Tan 04",
    },
]


def _norm(value: str | None) -> str:
    if not value:
        return ""
    return " ".join(value.strip().lower().replace("&", " and ").split())


def _product_consistent(actual: str | None, expected: str | None) -> bool:
    actual_norm = _norm(actual)
    expected_norm = _norm(expected)
    if not actual_norm or not expected_norm:
        return False
    if expected_norm in actual_norm:
        return True
    actual_tokens = set(actual_norm.split())
    expected_tokens = set(expected_norm.split())
    if not expected_tokens:
        return False
    overlap = len(actual_tokens.intersection(expected_tokens)) / len(expected_tokens)
    return overlap >= 0.65


def _brand_consistent(actual: str | None, expected: str | None) -> bool:
    actual_norm = _norm(actual)
    expected_norm = _norm(expected)
    if not actual_norm or not expected_norm:
        return False
    if actual_norm == expected_norm:
        return True
    if expected_norm in actual_norm or actual_norm in expected_norm:
        return True
    alias_pairs = {
        ("nykaa", "nykaa cosmetics"),
        ("mac", "m a c"),
    }
    for left, right in alias_pairs:
        if {actual_norm, expected_norm} == {left, right}:
            return True
    return False


def parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="Run fixed URL product-page validation batch")
    p.add_argument(
        "--output-dir",
        default="data/raw_catalog/live_verify_batch_fixed_urls",
        help="output directory for verify_batch.json/csv",
    )
    p.add_argument("--max-retries", type=int, default=2, help="retries for transient failures")
    return p


def main() -> None:
    args = parser().parse_args()
    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    client = FirecrawlClient.from_env()
    rows: list[dict[str, Any]] = []

    for case in FIXED_CASES:
        row: dict[str, Any] = {
            "retailer": case["retailer"],
            "source_url": case["source_url"],
            "status": "error_hard",
            "brand_name": None,
            "product_name": None,
            "category": None,
            "variant_name": None,
            "price": None,
            "currency": None,
            "mismatch_reasons": [],
            "validation_signals": {},
            "retry_count": 0,
            "diagnostic_raw_fragment": None,
        }
        try:
            response, retry_count = client.scrape_product_page_with_retry(
                case["source_url"],
                PRODUCT_EXTRACT_SCHEMA,
                max_retries=max(0, args.max_retries),
            )
            row["retry_count"] = retry_count
        except FirecrawlClientError as exc:
            kind = classify_error_kind(str(exc))
            row["status"] = "error_transient" if kind == "transient" else "error_hard"
            row["mismatch_reasons"] = [f"request-failure:{exc}"]
            rows.append(row)
            continue

        extracted = (response.get("data", {}) or {}).get("extract", {})
        if not isinstance(extracted, dict) or not extracted:
            row["status"] = "error_hard"
            row["mismatch_reasons"] = ["empty-extraction-result"]
            rows.append(row)
            continue

        page = ProductPageExtract(
            retailer=case["retailer"],
            source_url=case["source_url"],
            extracted=extracted,
            raw_response=response,
        )
        records, diagnostics = extract_validated_raw_records(page, retry_count=row["retry_count"])
        row["validation_signals"] = {
            "agreed": diagnostics.agreed_signals,
            "disagreed": diagnostics.disagreed_signals,
            "weak": diagnostics.weak_signals,
            "url_evidence_strength": diagnostics.url_evidence_strength,
        }
        if not diagnostics.is_valid:
            row["status"] = "validation_failed"
            row["brand_name"] = diagnostics.grounded_brand
            row["product_name"] = diagnostics.grounded_product_name
            row["mismatch_reasons"] = (
                diagnostics.mismatch_reason.split(",") if diagnostics.mismatch_reason else []
            )
            row["diagnostic_raw_fragment"] = diagnostics.raw_fragment
            rows.append(row)
            continue

        best = records[0] if records else None
        if best:
            row["brand_name"] = best.brand_name
            row["product_name"] = best.product_name
            row["category"] = best.category
            row["variant_name"] = best.variant_name
            row["price"] = best.price
            row["currency"] = best.currency

        expectation_mismatches: list[str] = []
        if not _brand_consistent(row["brand_name"], case["expected_brand"]):
            expectation_mismatches.append("expected-brand-mismatch")
        if not _product_consistent(row["product_name"], case["expected_product"]):
            expectation_mismatches.append("expected-product-mismatch")
        if _norm(row["category"]) != _norm(case["expected_category"]):
            expectation_mismatches.append("expected-category-mismatch")
        if _norm(row["variant_name"]) != _norm(case["expected_variant"]):
            expectation_mismatches.append("expected-variant-mismatch")

        if expectation_mismatches:
            row["status"] = "validation_failed"
            row["mismatch_reasons"] = expectation_mismatches
            row["diagnostic_raw_fragment"] = diagnostics.raw_fragment
        else:
            row["status"] = "matched"
            row["mismatch_reasons"] = []

        rows.append(row)

    summary = {
        "total_tested": len(rows),
        "matched": sum(1 for row in rows if row["status"] == "matched"),
        "validation_failed": sum(1 for row in rows if row["status"] == "validation_failed"),
        "error_transient": sum(1 for row in rows if row["status"] == "error_transient"),
        "error_hard": sum(1 for row in rows if row["status"] == "error_hard"),
        "records": rows,
    }

    (output_dir / "verify_batch.json").write_text(
        json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    with (output_dir / "verify_batch.csv").open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(
            handle,
            fieldnames=[
                "retailer",
                "source_url",
                "status",
                "brand_name",
                "product_name",
                "category",
                "variant_name",
                "price",
                "currency",
                "mismatch_reasons",
                "retry_count",
                "url_evidence_strength",
            ],
        )
        writer.writeheader()
        for row in rows:
            writer.writerow(
                {
                    "retailer": row["retailer"],
                    "source_url": row["source_url"],
                    "status": row["status"],
                    "brand_name": row["brand_name"],
                    "product_name": row["product_name"],
                    "category": row["category"],
                    "variant_name": row["variant_name"],
                    "price": row["price"],
                    "currency": row["currency"],
                    "mismatch_reasons": "|".join(row["mismatch_reasons"]),
                    "retry_count": row["retry_count"],
                    "url_evidence_strength": row["validation_signals"].get("url_evidence_strength"),
                }
            )

    print(json.dumps({k: summary[k] for k in summary if k != "records"}, indent=2))


if __name__ == "__main__":
    main()
