from __future__ import annotations

from dataclasses import dataclass


RetailerCode = str

NYKAA: RetailerCode = "NYKAA"
TIRA: RetailerCode = "TIRA"
SEPHORA_INDIA: RetailerCode = "SEPHORA_INDIA"

SUPPORTED_RETAILERS: tuple[RetailerCode, ...] = (NYKAA, TIRA, SEPHORA_INDIA)
SUPPORTED_CATEGORIES: tuple[str, ...] = ("foundation", "concealer", "lipstick", "blush")


@dataclass(frozen=True)
class ListingSeed:
    retailer: RetailerCode
    category: str
    url: str


LISTING_SEEDS: tuple[ListingSeed, ...] = (
    ListingSeed(NYKAA, "foundation", "https://www.nykaa.com/makeup/face/foundation/c/651"),
    ListingSeed(NYKAA, "concealer", "https://www.nykaa.com/makeup/face/concealer/c/652"),
    ListingSeed(NYKAA, "lipstick", "https://www.nykaa.com/makeup/lips/lipstick/c/654"),
    ListingSeed(NYKAA, "blush", "https://www.nykaa.com/makeup/face/blush/c/656"),
    ListingSeed(TIRA, "foundation", "https://www.tirabeauty.com/c/makeup/face/foundation"),
    ListingSeed(TIRA, "concealer", "https://www.tirabeauty.com/c/makeup/face/concealer"),
    ListingSeed(TIRA, "lipstick", "https://www.tirabeauty.com/c/makeup/lips/lipstick"),
    ListingSeed(TIRA, "blush", "https://www.tirabeauty.com/c/makeup/face/blush"),
    ListingSeed(
        SEPHORA_INDIA,
        "foundation",
        "https://www.sephora.in/shop/makeup/face/foundation",
    ),
    ListingSeed(
        SEPHORA_INDIA,
        "concealer",
        "https://www.sephora.in/shop/makeup/face/concealer",
    ),
    ListingSeed(
        SEPHORA_INDIA,
        "lipstick",
        "https://www.sephora.in/shop/makeup/lips/lipstick",
    ),
    ListingSeed(SEPHORA_INDIA, "blush", "https://www.sephora.in/shop/makeup/face/blush"),
)


def normalize_category(value: str) -> str:
    return value.strip().lower().replace("_", " ").replace("-", " ")


def matches_category(raw_category: str | None, category_filter: str) -> bool:
    if not raw_category:
        return False
    normalized = normalize_category(raw_category)
    category = normalize_category(category_filter)
    if category == "blush":
        return any(token in normalized for token in ("blush", "cheek"))
    return category in normalized
