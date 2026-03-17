from __future__ import annotations

from dataclasses import dataclass, asdict
from datetime import datetime, timezone
from typing import Any


RetailerCode = str


@dataclass(frozen=True)
class TargetSpec:
    retailers: list[RetailerCode]
    categories: list[str]
    brands: list[str]
    max_products_per_listing: int


@dataclass(frozen=True)
class RawCatalogRecord:
    retailer: str
    source_url: str
    brand_name: str | None
    category: str | None
    product_name: str | None
    variant_name: str | None
    product_image_url: str | None
    shade_swatch_image_url: str | None
    shade_swatch_hex: str | None
    price: str | None
    currency: str | None
    finish_text: str | None
    texture_text: str | None
    coverage_text: str | None
    format_text: str | None
    scraped_at: str
    raw_payload: dict[str, Any]
    raw_fragment: dict[str, Any]

    @staticmethod
    def now_iso() -> str:
        return datetime.now(timezone.utc).isoformat()

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass(frozen=True)
class ProductPageExtract:
    retailer: str
    source_url: str
    extracted: dict[str, Any]
    raw_response: dict[str, Any]


@dataclass(frozen=True)
class CrawlEvent:
    level: str
    stage: str
    message: str
    retailer: str | None = None
    url: str | None = None
    category: str | None = None
    timestamp: str = RawCatalogRecord.now_iso()

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass(frozen=True)
class ExtractionDiagnostics:
    source_url: str
    page_title: str | None
    primary_heading: str | None
    extracted_product_name: str | None
    extracted_brand: str | None
    grounded_product_name: str | None
    grounded_brand: str | None
    grounded_source: str
    is_valid: bool
    validation_status: str
    mismatch_reason: str | None
    agreed_signals: list[str]
    disagreed_signals: list[str]
    weak_signals: list[str]
    url_evidence_strength: str
    raw_fragment: dict[str, Any]
    retry_count: int = 0

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)
