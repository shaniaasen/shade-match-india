from __future__ import annotations

from datetime import datetime, timezone
from typing import Any
from urllib.parse import parse_qs, urlparse

from catalog_scraper.models import (
    ExtractionDiagnostics,
    ProductPageExtract,
    RawCatalogRecord,
)


PRODUCT_EXTRACT_SCHEMA: dict[str, Any] = {
    "type": "object",
    "properties": {
        "brand": {"type": "string"},
        "category": {"type": "string"},
        "product_name": {"type": "string"},
        "product_image_url": {"type": "string"},
        "price": {"type": ["string", "number", "null"]},
        "currency": {"type": "string"},
        "finish_text": {"type": "string"},
        "texture_text": {"type": "string"},
        "coverage_text": {"type": "string"},
        "format_text": {"type": "string"},
        "shades": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "name": {"type": "string"},
                    "swatch_image_url": {"type": "string"},
                    "swatch_hex": {"type": "string"},
                    "price": {"type": ["string", "number", "null"]},
                },
                "required": ["name"],
            },
        },
    },
    "required": ["product_name"],
}


def _to_text(value: Any) -> str | None:
    if value is None:
        return None
    text = str(value).strip()
    return text if text else None


def _to_price(value: Any) -> str | None:
    if value is None:
        return None
    text = str(value).strip()
    return text if text else None


def _normalize_text_for_match(value: str | None) -> str:
    if not value:
        return ""
    import re

    lowered = value.lower().replace("&", " and ")
    lowered = re.sub(r"[^a-z0-9]+", " ", lowered)
    return " ".join(lowered.split())


def _extract_root(raw_response: dict[str, Any]) -> dict[str, Any]:
    data = raw_response.get("data")
    if isinstance(data, dict):
        extracted = data.get("extract")
        if isinstance(extracted, dict):
            return extracted
    extracted = raw_response.get("extracted")
    if isinstance(extracted, dict):
        return extracted
    return {}


def _extract_data(raw_response: dict[str, Any]) -> dict[str, Any]:
    data = raw_response.get("data")
    if isinstance(data, dict):
        return data
    return {}


def _extract_page_title(raw_response: dict[str, Any]) -> str | None:
    metadata = _extract_data(raw_response).get("metadata")
    if isinstance(metadata, dict):
        return _to_text(metadata.get("title"))
    return None


def _extract_primary_h1(raw_response: dict[str, Any]) -> str | None:
    html = _to_text(_extract_data(raw_response).get("html"))
    if not html:
        return None
    import re

    match = re.search(r"<h1[^>]*>(.*?)</h1>", html, re.IGNORECASE | re.DOTALL)
    if not match:
        return None
    text = re.sub(r"<[^>]+>", " ", match.group(1))
    heading = _to_text(" ".join(text.split()))
    if not heading:
        return None
    # Filter noisy headings produced by icon/sprite payloads.
    import re

    tokens = [token for token in re.split(r"\s+", heading) if token]
    alpha_tokens = [token for token in tokens if re.search(r"[A-Za-z]", token)]
    noisy_tokens = [token for token in tokens if re.search(r"[0-9]{4,}|[A-Fa-f0-9]{8,}", token)]
    lower_heading = heading.lower()
    noisy_markers = ("icon swatch", ".jpg", ".png", ".svg", "textured swatch")
    if (
        len(tokens) > 24
        or len(alpha_tokens) < 2
        or len(noisy_tokens) > 4
        or any(marker in lower_heading for marker in noisy_markers)
    ):
        return None
    return heading


def _extract_structured_product_name(raw_response: dict[str, Any]) -> str | None:
    import json
    import re

    html = _to_text(_extract_data(raw_response).get("html"))
    if not html:
        return None
    scripts = re.findall(
        r'<script[^>]+type=["\\\']application/ld\\+json["\\\'][^>]*>(.*?)</script>',
        html,
        flags=re.IGNORECASE | re.DOTALL,
    )
    for script_body in scripts:
        try:
            payload = json.loads(script_body.strip())
        except Exception:
            continue
        candidates: list[dict[str, Any]] = []
        if isinstance(payload, dict):
            if isinstance(payload.get("@graph"), list):
                candidates.extend([x for x in payload["@graph"] if isinstance(x, dict)])
            candidates.append(payload)
        elif isinstance(payload, list):
            candidates.extend([x for x in payload if isinstance(x, dict)])
        for obj in candidates:
            obj_type = str(obj.get("@type", "")).lower()
            if "product" not in obj_type:
                continue
            name = _to_text(obj.get("name"))
            if name:
                return name
    return None


def _normalize_slug_text(value: str) -> str:
    import re

    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def _slug_tokens(value: str) -> list[str]:
    return [token for token in _normalize_slug_text(value).split("-") if token]


def _title_case_slug(value: str) -> str:
    return " ".join(part.capitalize() for part in _slug_tokens(value))


def _source_slug(source_url: str) -> str:
    path = urlparse(source_url).path.strip("/")
    if not path:
        return ""
    return path.split("/")[-1].strip()


def _source_path_segments(source_url: str) -> list[str]:
    return [seg for seg in urlparse(source_url).path.split("/") if seg]


def _is_semantic_slug(slug: str) -> bool:
    tokens = _slug_tokens(slug)
    if not tokens:
        return False
    if len(tokens) == 1 and tokens[0].isdigit():
        return False
    if sum(1 for token in tokens if token.isdigit()) >= max(1, len(tokens) - 1):
        return False
    generic = {"p", "product", "products", "item", "sku"}
    meaningful = [token for token in tokens if token not in generic and not token.isdigit()]
    return len(meaningful) >= 2


def _infer_category_from_slug_tokens(tokens: set[str]) -> str | None:
    if "blush" in tokens:
        return "blush"
    if "lipstick" in tokens or "lip" in tokens:
        return "lipstick"
    if "concealer" in tokens:
        return "concealer"
    if "foundation" in tokens:
        return "foundation"
    return None


def _token_overlap(left: str | None, right: str | None) -> float:
    if not left or not right:
        return 0.0
    left_tokens = set(_slug_tokens(left))
    right_tokens = set(_slug_tokens(right))
    if not left_tokens or not right_tokens:
        return 0.0
    overlap = left_tokens.intersection(right_tokens)
    return len(overlap) / max(1, len(left_tokens))


def _extract_markdown_links(markdown: str) -> list[tuple[str, str]]:
    import re

    matches = re.finditer(
        r"\[(?P<label>[^\]]+)\]\((?P<url>https?://[^)\s]+)\)",
        markdown,
        re.IGNORECASE | re.DOTALL,
    )
    rows: list[tuple[str, str]] = []
    for match in matches:
        label = _to_text(match.group("label")) or ""
        url = _to_text(match.group("url")) or ""
        if not url:
            continue
        label = label.replace("\\", " ")
        label = " ".join(label.split())
        rows.append((label, url))
    return rows


def _ground_from_source_slug(
    page: ProductPageExtract, extracted: dict[str, Any]
) -> tuple[dict[str, Any], str]:
    source_slug = _source_slug(page.source_url)
    direct_product_name: str | None = None
    direct_variant: str | None = None
    inferred_category: str | None = None
    if source_slug and _is_semantic_slug(source_slug):
        inferred_category = _infer_category_from_slug_tokens(set(_slug_tokens(source_slug)))
        url_base = source_slug
        url_variant: str | None = None
        if "-v-" in source_slug:
            url_base, url_variant = source_slug.split("-v-", 1)
        brand_name = _to_text(extracted.get("brand"))
        brand_slug = _normalize_slug_text(brand_name) if brand_name else ""
        product_slug = url_base
        if brand_slug and url_base.startswith(f"{brand_slug}-"):
            product_slug = url_base[len(brand_slug) + 1 :]
        direct_product_name = _title_case_slug(product_slug) or None
        direct_variant = _title_case_slug(url_variant or "") or None

    markdown = _to_text(_extract_data(page.raw_response).get("markdown")) or ""
    links = _extract_markdown_links(markdown)
    if not links or not source_slug:
        if direct_product_name:
            grounded = {
                **extracted,
                "product_name": direct_product_name,
                "category": inferred_category or extracted.get("category"),
                "shades": [{"name": direct_variant}] if direct_variant else extracted.get("shades", []),
            }
            return grounded, "url-slug-direct"
        return extracted, "extract"

    candidates: list[tuple[float, str, str]] = []
    for label, url in links:
        target_slug = _source_slug(url)
        score = _token_overlap(source_slug, target_slug)
        if score <= 0:
            continue
        candidates.append((score, label, target_slug))

    if not candidates:
        if direct_product_name:
            grounded = {
                **extracted,
                "product_name": direct_product_name,
                "category": inferred_category or extracted.get("category"),
                "shades": [{"name": direct_variant}] if direct_variant else extracted.get("shades", []),
            }
            return grounded, "url-slug-direct"
        return extracted, "extract"

    candidates.sort(key=lambda row: row[0], reverse=True)
    best_score, best_label, best_slug = candidates[0]
    if best_score < 0.55:
        if direct_product_name:
            grounded = {
                **extracted,
                "product_name": direct_product_name,
                "category": inferred_category or extracted.get("category"),
                "shades": [{"name": direct_variant}] if direct_variant else extracted.get("shades", []),
            }
            return grounded, "url-slug-direct"
        return extracted, "extract"

    brand_name = _to_text(extracted.get("brand"))
    brand_slug = _normalize_slug_text(brand_name) if brand_name else ""
    base_slug = best_slug
    variant_slug: str | None = None
    if "-v-" in base_slug:
        base_slug, variant_slug = base_slug.split("-v-", 1)

    product_slug = base_slug
    if brand_slug and base_slug.startswith(f"{brand_slug}-"):
        product_slug = base_slug[len(brand_slug) + 1 :]

    grounded_name = _title_case_slug(product_slug) or _to_text(extracted.get("product_name"))
    grounded_variant = _title_case_slug(variant_slug or "")
    if not grounded_variant and "•" in best_label:
        grounded_variant = _to_text(best_label.split("•", 1)[1]) or ""

    inferred_category = inferred_category or _infer_category_from_slug_tokens(set(_slug_tokens(source_slug)))

    grounded = {
        **extracted,
        "product_name": grounded_name,
        "category": inferred_category or extracted.get("category"),
        "shades": [{"name": grounded_variant}] if grounded_variant else extracted.get("shades", []),
    }
    return grounded, "url-grounded"


def _validate_grounding(
    source_url: str,
    retailer: str,
    extracted: dict[str, Any],
    page_title: str | None,
    primary_heading: str | None,
    structured_product_name: str | None,
) -> tuple[bool, str | None, list[str], list[str], list[str], str]:
    source_slug = _source_slug(source_url)
    product_name = _to_text(extracted.get("product_name"))
    brand_name = _to_text(extracted.get("brand"))

    slug_score = _token_overlap(source_slug, product_name)
    title_score = _token_overlap(page_title, product_name) if page_title else 0.0
    heading_score = _token_overlap(primary_heading, product_name) if primary_heading else 0.0
    canonical_url = _to_text(extracted.get("_canonical_url"))
    canonical_score = _token_overlap(canonical_url, product_name) if canonical_url else 0.0
    structured_score = _token_overlap(structured_product_name, product_name) if structured_product_name else 0.0

    reasons: list[str] = []
    agreed_signals: list[str] = []
    disagreed_signals: list[str] = []
    weak_signals: list[str] = []
    strong_disagreements: list[str] = []

    slug_strength = "strong" if _is_semantic_slug(source_slug) else "weak"
    if slug_strength == "weak":
        weak_signals.append("url-slug")

    if not product_name:
        reasons.append("missing-product-name")
        strong_disagreements.append("missing-product-name")
    if slug_strength == "strong":
        if slug_score < 0.45:
            reasons.append("url-slug-product-mismatch")
            disagreed_signals.append("url-slug")
            strong_disagreements.append("url-slug")
        else:
            agreed_signals.append("url-slug")
    else:
        if slug_score >= 0.45:
            agreed_signals.append("url-slug")
        else:
            weak_signals.append("url-slug-product-mismatch")
    if page_title and page_title.lower() not in {"sephora india", "nykaa", "tira"} and title_score < 0.25:
        reasons.append("page-title-product-mismatch")
        disagreed_signals.append("page-title")
        strong_disagreements.append("page-title")
    elif page_title:
        agreed_signals.append("page-title")
    primary_heading_mismatch = False
    if primary_heading and heading_score < 0.3:
        primary_heading_mismatch = True
        disagreed_signals.append("primary-heading")
    elif primary_heading:
        agreed_signals.append("primary-heading")
    else:
        weak_signals.append("primary-heading-missing-or-noisy")

    if structured_product_name:
        if structured_score >= 0.35:
            agreed_signals.append("structured-product")
        else:
            reasons.append("structured-product-mismatch")
            disagreed_signals.append("structured-product")
            strong_disagreements.append("structured-product")
    else:
        weak_signals.append("structured-product-missing")

    if canonical_url:
        if canonical_score >= 0.4:
            agreed_signals.append("canonical-url")
        else:
            weak_signals.append("canonical-url-mismatch")
    else:
        weak_signals.append("canonical-url-missing")

    slug_tokens = set(_slug_tokens(source_slug))
    inferred_category = _infer_category_from_slug_tokens(slug_tokens)
    category = _to_text(extracted.get("category")) or ""
    if inferred_category and inferred_category not in category.lower() and category:
        if category.lower() not in {"makeup", "face", "beauty"}:
            reasons.append("category-context-mismatch")
            disagreed_signals.append("category-context")
            strong_disagreements.append("category-context")
        else:
            weak_signals.append("category-generic")
    elif inferred_category and category:
        agreed_signals.append("category-context")

    retailer_like_brands = {"nykaa", "tira", "sephora", "sephora india"}
    if (
        brand_name
        and brand_name.lower() not in retailer_like_brands
        and "rare" in slug_tokens
        and "rare" not in brand_name.lower()
    ):
        reasons.append("brand-url-mismatch")
        disagreed_signals.append("brand-url")
        strong_disagreements.append("brand-url")
    elif brand_name:
        agreed_signals.append("brand")

    query = parse_qs(urlparse(source_url).query)
    if query.get("skuId"):
        agreed_signals.append("variant-query-skuId")
    elif query.get("variant") or query.get("shade"):
        agreed_signals.append("variant-query")

    strong_positive = {"url-slug", "page-title", "canonical-url", "structured-product"}
    strong_positive_count = len([signal for signal in agreed_signals if signal in strong_positive])
    if primary_heading_mismatch:
        if strong_positive_count >= 2:
            weak_signals.append("primary-heading-product-mismatch")
        else:
            reasons.append("primary-heading-product-mismatch")
            strong_disagreements.append("primary-heading")

    # Retailer-aware lenience for ID-style PDP URLs (e.g., Nykaa /p/188754).
    segments = _source_path_segments(source_url)
    is_id_style_pdp = retailer.upper() == "NYKAA" and any(seg == "p" for seg in segments) and source_slug.isdigit()
    if is_id_style_pdp:
        weak_signals.append("id-style-pdp-url")
        strong_disagreements = [item for item in strong_disagreements if item != "url-slug"]
        reasons = [item for item in reasons if item != "url-slug-product-mismatch"]

    if strong_disagreements:
        return (
            False,
            ",".join(reasons) if reasons else ",".join(strong_disagreements),
            agreed_signals,
            disagreed_signals,
            weak_signals,
            slug_strength,
        )
    return True, None, agreed_signals, disagreed_signals, weak_signals, slug_strength


def to_product_extract(payload: dict[str, Any]) -> ProductPageExtract:
    retailer = _to_text(payload.get("retailer")) or "UNKNOWN"
    source_url = _to_text(payload.get("source_url")) or ""
    raw_response = payload.get("raw_response")
    payload_extracted = payload.get("extracted")
    if not isinstance(payload_extracted, dict):
        payload_extracted = {}

    extracted: dict[str, Any] = {}
    if isinstance(raw_response, dict):
        extracted = _extract_root(raw_response)
    if not extracted:
        extracted = payload_extracted
    elif payload_extracted:
        # Preserve richer fixture/external extracted fields (like shades) when
        # raw response extract is partial.
        extracted = {**extracted, **payload_extracted}

    return ProductPageExtract(
        retailer=retailer,
        source_url=source_url,
        extracted=extracted,
        raw_response=raw_response if isinstance(raw_response, dict) else payload,
    )


def extract_raw_records(page: ProductPageExtract) -> list[RawCatalogRecord]:
    scraped_at = datetime.now(timezone.utc).isoformat()
    root = page.extracted

    product_name = _to_text(root.get("product_name"))
    brand_name = _to_text(root.get("brand"))
    category = _to_text(root.get("category"))
    product_image_url = _to_text(root.get("product_image_url"))
    price = _to_price(root.get("price"))
    currency = _to_text(root.get("currency"))
    finish_text = _to_text(root.get("finish_text"))
    texture_text = _to_text(root.get("texture_text"))
    coverage_text = _to_text(root.get("coverage_text"))
    format_text = _to_text(root.get("format_text"))

    shades = root.get("shades")
    shade_rows: list[dict[str, Any]] = []
    if isinstance(shades, list):
        shade_rows = [row for row in shades if isinstance(row, dict)]
    product_name_norm = _normalize_text_for_match(product_name)
    if shade_rows and product_name_norm:
        matched_row: dict[str, Any] | None = None
        for row in shade_rows:
            shade_name = _to_text(row.get("name"))
            shade_name_norm = _normalize_text_for_match(shade_name)
            if shade_name_norm and (
                shade_name_norm in product_name_norm
                or all(token in product_name_norm for token in shade_name_norm.split())
            ):
                matched_row = row
                break
        if matched_row is not None:
            shade_rows = [matched_row, *[row for row in shade_rows if row is not matched_row]]

    records: list[RawCatalogRecord] = []
    if not shade_rows:
        records.append(
            RawCatalogRecord(
                retailer=page.retailer,
                source_url=page.source_url,
                brand_name=brand_name,
                category=category,
                product_name=product_name,
                variant_name=None,
                product_image_url=product_image_url,
                shade_swatch_image_url=None,
                shade_swatch_hex=None,
                price=price,
                currency=currency,
                finish_text=finish_text,
                texture_text=texture_text,
                coverage_text=coverage_text,
                format_text=format_text,
                scraped_at=scraped_at,
                raw_payload=page.raw_response,
                raw_fragment={"product": root},
            )
        )
        return records

    for shade in shade_rows:
        shade_name = _to_text(shade.get("name"))
        if not shade_name:
            continue

        shade_price = _to_price(shade.get("price")) or price
        records.append(
            RawCatalogRecord(
                retailer=page.retailer,
                source_url=page.source_url,
                brand_name=brand_name,
                category=category,
                product_name=product_name,
                variant_name=shade_name,
                product_image_url=product_image_url,
                shade_swatch_image_url=_to_text(shade.get("swatch_image_url")),
                shade_swatch_hex=_to_text(shade.get("swatch_hex")),
                price=shade_price,
                currency=currency,
                finish_text=finish_text,
                texture_text=texture_text,
                coverage_text=coverage_text,
                format_text=format_text,
                scraped_at=scraped_at,
                raw_payload=page.raw_response,
                raw_fragment={"product": root, "shade": shade},
            )
        )

    return records


def extract_validated_raw_records(
    page: ProductPageExtract,
    retry_count: int = 0,
) -> tuple[list[RawCatalogRecord], ExtractionDiagnostics]:
    raw_extract = page.extracted
    page_title = _extract_page_title(page.raw_response)
    primary_heading = _extract_primary_h1(page.raw_response)
    structured_product_name = _extract_structured_product_name(page.raw_response)
    metadata = _extract_data(page.raw_response).get("metadata")
    canonical_url = None
    if isinstance(metadata, dict):
        canonical_url = _to_text(metadata.get("og:url")) or _to_text(metadata.get("ogUrl")) or _to_text(
            metadata.get("url")
        )
    grounded_extract, grounded_source = _ground_from_source_slug(page, raw_extract)
    grounded_extract_with_context = {**grounded_extract}
    if canonical_url:
        grounded_extract_with_context["_canonical_url"] = canonical_url
    is_valid, mismatch_reason, agreed_signals, disagreed_signals, weak_signals, url_strength = _validate_grounding(
        page.source_url,
        page.retailer,
        grounded_extract_with_context,
        page_title,
        primary_heading,
        structured_product_name,
    )

    grounded_page = ProductPageExtract(
        retailer=page.retailer,
        source_url=page.source_url,
        extracted=grounded_extract,
        raw_response=page.raw_response,
    )
    records = extract_raw_records(grounded_page) if is_valid else []

    diagnostics = ExtractionDiagnostics(
        source_url=page.source_url,
        page_title=page_title,
        primary_heading=primary_heading,
        extracted_product_name=_to_text(raw_extract.get("product_name")),
        extracted_brand=_to_text(raw_extract.get("brand")),
        grounded_product_name=_to_text(grounded_extract.get("product_name")),
        grounded_brand=_to_text(grounded_extract.get("brand")),
        grounded_source=grounded_source,
        is_valid=is_valid,
        validation_status="matched" if is_valid else "validation_failed",
        mismatch_reason=mismatch_reason,
        agreed_signals=agreed_signals,
        disagreed_signals=disagreed_signals,
        weak_signals=weak_signals,
        url_evidence_strength=url_strength,
        retry_count=retry_count,
        raw_fragment={
            "extract": grounded_extract,
            "metadata": metadata,
            "structured_product_name": structured_product_name,
        },
    )
    return records, diagnostics
