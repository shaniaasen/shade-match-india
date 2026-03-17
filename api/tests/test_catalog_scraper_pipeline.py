from __future__ import annotations

import json
from pathlib import Path

from catalog_scraper.extract import extract_raw_records, to_product_extract
from catalog_scraper.models import TargetSpec
from catalog_scraper.pipeline import PipelineOptions, run_pipeline


def test_extract_raw_records_from_shades() -> None:
    page = to_product_extract(
        {
            "retailer": "NYKAA",
            "source_url": "https://www.nykaa.com/p/rare",
            "extracted": {
                "brand": "Rare Beauty",
                "category": "Liquid Blush",
                "product_name": "Soft Pinch Liquid Blush",
                "price": "2590",
                "currency": "INR",
                "shades": [
                    {"name": "Hope", "swatch_hex": "#d47e8d"},
                    {"name": "Joy", "swatch_hex": "#c75c66"},
                ],
            },
        }
    )

    records = extract_raw_records(page)

    assert len(records) == 2
    assert records[0].variant_name == "Hope"
    assert records[0].shade_swatch_hex == "#d47e8d"
    assert records[1].variant_name == "Joy"


def test_pipeline_fixture_run_writes_raw_outputs(tmp_path: Path) -> None:
    fixture_rows = [
        {
            "retailer": "SEPHORA_INDIA",
            "source_url": "https://www.sephora.in/p/soft-pinch-liquid-blush",
            "extracted": {
                "brand": "Rare Beauty",
                "category": "Liquid Blush",
                "product_name": "Soft Pinch Liquid Blush",
                "price": "2590",
                "currency": "INR",
                "shades": [
                    {"name": "Hope", "swatch_hex": "#d47e8d"},
                    {"name": "Happy", "swatch_hex": "#e27d95"},
                ],
            },
            "raw_response": {"data": {"extract": {"product_name": "Soft Pinch Liquid Blush"}}},
        }
    ]
    fixture_path = tmp_path / "fixture.json"
    fixture_path.write_text(json.dumps(fixture_rows), encoding="utf-8")

    result = run_pipeline(
        target=TargetSpec(
            retailers=["SEPHORA_INDIA"],
            categories=["blush"],
            brands=["rare beauty"],
            max_products_per_listing=5,
        ),
        options=PipelineOptions(
            output_dir=str(tmp_path / "out"),
            append=False,
            dry_run=False,
            fixture_path=str(fixture_path),
        ),
    )

    assert result.records_written == 2
    assert (tmp_path / "out" / "raw_products.jsonl").exists()
    assert (tmp_path / "out" / "raw_products.csv").exists()
    assert (tmp_path / "out" / "crawl_log.jsonl").exists()


def test_pipeline_append_skips_existing_rows(tmp_path: Path) -> None:
    fixture_rows = [
        {
            "retailer": "NYKAA",
            "source_url": "https://www.nykaa.com/p/cheeky",
            "extracted": {
                "brand": "Nykaa Cosmetics",
                "category": "Powder Blush",
                "product_name": "Get Cheeky! Powder Blush",
                "price": "399",
                "currency": "INR",
                "shades": [{"name": "Coral Crush"}],
            },
        }
    ]
    fixture_path = tmp_path / "fixture.json"
    fixture_path.write_text(json.dumps(fixture_rows), encoding="utf-8")

    options = PipelineOptions(
        output_dir=str(tmp_path / "out"),
        append=True,
        dry_run=False,
        fixture_path=str(fixture_path),
    )
    target = TargetSpec(
        retailers=["NYKAA"],
        categories=["blush"],
        brands=[],
        max_products_per_listing=5,
    )

    first = run_pipeline(target=target, options=options)
    second = run_pipeline(target=target, options=options)

    assert first.records_written == 1
    assert second.records_written == 0
