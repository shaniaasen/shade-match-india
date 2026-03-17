from __future__ import annotations

from catalog_scraper.extract import extract_validated_raw_records
from catalog_scraper.models import ProductPageExtract


def test_product_grounding_prefers_url_matched_product_over_unrelated_extract() -> None:
    page = ProductPageExtract(
        retailer="SEPHORA_INDIA",
        source_url="https://www.sephora.in/p/rare-soft-pinch-liquid-blush",
        extracted={
            "brand": "Rare Beauty",
            "category": "Makeup",
            "product_name": "Perfect Strokes Universal Volumizing Mascara",
            "price": 1500,
            "currency": "INR",
            "shades": [{"name": "Universal"}],
        },
        raw_response={
            "data": {
                "metadata": {"title": "Sephora India"},
                "markdown": " "
                "[SEPHORA EXCLUSIVE Rare Beauty Perfect Strokes Universal Volumizing Mascara • Universal](https://sephora.in/product/rare-beauty-perfect-strokes-universal-volumizing-mascara-v-universal) "
                "[SEPHORA EXCLUSIVE Rare Beauty Soft Pinch Liquid Blush • Believe](https://sephora.in/product/rare-beauty-soft-pinch-liquid-blush-v-believe)",
            }
        },
    )

    records, diagnostics = extract_validated_raw_records(page)

    assert diagnostics.is_valid is True
    assert diagnostics.grounded_source in {"url-grounded", "url-slug-direct"}
    assert diagnostics.grounded_product_name in {
        "Soft Pinch Liquid Blush",
        "Rare Soft Pinch Liquid Blush",
    }
    assert len(records) == 1
    assert records[0].product_name in {
        "Soft Pinch Liquid Blush",
        "Rare Soft Pinch Liquid Blush",
    }
    assert records[0].variant_name == "Believe"
    assert "url-slug" in diagnostics.agreed_signals
    assert diagnostics.url_evidence_strength == "strong"


def test_mismatch_is_flagged_and_not_accepted() -> None:
    page = ProductPageExtract(
        retailer="SEPHORA_INDIA",
        source_url="https://www.sephora.in/p/rare-soft-pinch-liquid-blush",
        extracted={
            "brand": "Rare Beauty",
            "category": "Makeup",
            "product_name": "Perfect Strokes Universal Volumizing Mascara",
            "shades": [{"name": "Universal"}],
        },
        raw_response={
            "data": {
                "metadata": {"title": "Rare Beauty Soft Pinch Liquid Blush"},
                "html": "<h1>Rare Beauty Soft Pinch Liquid Blush</h1>",
                "markdown": "[Rare Beauty Perfect Strokes Universal Volumizing Mascara](https://sephora.in/product/rare-beauty-perfect-strokes-universal-volumizing-mascara-v-universal)",
            }
        },
    )

    records, diagnostics = extract_validated_raw_records(page)

    assert diagnostics.is_valid is True
    assert diagnostics.grounded_product_name in {
        "Soft Pinch Liquid Blush",
        "Rare Soft Pinch Liquid Blush",
    }
    assert records


def test_variant_still_extracted_after_grounding() -> None:
    page = ProductPageExtract(
        retailer="TIRA",
        source_url="https://www.tirabeauty.com/p/fenty-cheeks-out-freestyle-cream-blush",
        extracted={
            "brand": "Fenty Beauty",
            "category": "Cream Blush",
            "product_name": "Cheeks Out Freestyle Cream Blush",
            "shades": [{"name": "Petal Poppin"}, {"name": "Summertime Wine"}],
            "currency": "INR",
        },
        raw_response={"data": {"metadata": {"title": "Cheeks Out Freestyle Cream Blush"}}},
    )

    records, diagnostics = extract_validated_raw_records(page)

    assert diagnostics.is_valid is True
    assert len(records) == 2
    assert {record.variant_name for record in records} == {
        "Petal Poppin",
        "Summertime Wine",
    }


def test_numeric_id_url_is_weak_evidence_and_does_not_fail_alone() -> None:
    page = ProductPageExtract(
        retailer="NYKAA",
        source_url="https://www.nykaa.com/some-product/p/188754?skuId=188758",
        extracted={
            "brand": "Nykaa",
            "category": "Foundation",
            "product_name": "SKINgenius Sculpting & Hydrating Dewy Foundation",
            "shades": [{"name": "True Tan 04"}],
        },
        raw_response={
            "data": {
                "metadata": {
                    "title": "Buy Nykaa Cosmetics SKINgenius Sculpting & Hydrating Dewy Foundation Online",
                    "og:url": "https://www.nykaa.com/nykaa-skingenius-sculpting-hydrating-foundation/p/188754",
                },
                "html": "<h1>SKINgenius Sculpting & Hydrating Dewy Foundation</h1>",
            }
        },
    )

    records, diagnostics = extract_validated_raw_records(page)

    assert diagnostics.is_valid is True
    assert diagnostics.url_evidence_strength == "weak"
    assert "id-style-pdp-url" in diagnostics.weak_signals
    assert len(records) == 1


def test_strong_title_heading_disagreement_triggers_validation_failure() -> None:
    page = ProductPageExtract(
        retailer="SEPHORA_INDIA",
        source_url="https://sephora.in/product/rare-beauty-soft-pinch-liquid-blush-v-believe",
        extracted={
            "brand": "Rare Beauty",
            "category": "Mascara",
            "product_name": "Perfect Strokes Universal Volumizing Mascara",
            "shades": [{"name": "Universal"}],
        },
        raw_response={
            "data": {
                "metadata": {"title": "Rare Beauty Perfect Strokes Universal Volumizing Mascara"},
                "html": "<h1>Perfect Strokes Universal Volumizing Mascara</h1>",
            }
        },
    )

    records, diagnostics = extract_validated_raw_records(page)

    assert diagnostics.is_valid is False
    assert diagnostics.mismatch_reason is not None
    assert records == []
