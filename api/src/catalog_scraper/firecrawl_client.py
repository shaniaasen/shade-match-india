from __future__ import annotations

import json
import os
import time
from dataclasses import dataclass
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


class FirecrawlClientError(RuntimeError):
    """Raised when Firecrawl request fails."""


def classify_error_kind(message: str) -> str:
    lower = message.lower()
    transient_markers = (
        "timed out",
        "timeout",
        "temporar",
        "try again",
        "connection reset",
        "connection aborted",
        "network error",
        "http 429",
        "http 502",
        "http 503",
        "http 504",
    )
    return "transient" if any(marker in lower for marker in transient_markers) else "hard"


@dataclass(frozen=True)
class FirecrawlClient:
    api_key: str
    base_url: str = "https://api.firecrawl.dev/v1"

    @classmethod
    def from_env(cls) -> "FirecrawlClient":
        api_key = os.getenv("FIRECRAWL_API_KEY")
        if not api_key:
            raise FirecrawlClientError(
                "FIRECRAWL_API_KEY is required for live crawling. "
                "Use fixture mode if no official key is available."
            )
        return cls(api_key=api_key)

    def _post(self, path: str, payload: dict[str, Any]) -> dict[str, Any]:
        body = json.dumps(payload).encode("utf-8")
        request = Request(
            f"{self.base_url}{path}",
            data=body,
            method="POST",
            headers={
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json",
            },
        )
        try:
            with urlopen(request, timeout=45) as response:
                raw = response.read().decode("utf-8")
                data = json.loads(raw)
        except HTTPError as exc:
            detail = exc.read().decode("utf-8", errors="ignore")
            raise FirecrawlClientError(f"HTTP {exc.code} for {path}: {detail}") from exc
        except URLError as exc:
            raise FirecrawlClientError(f"Network error for {path}: {exc}") from exc
        except TimeoutError as exc:
            raise FirecrawlClientError(f"Timeout for {path}: {exc}") from exc

        if isinstance(data, dict) and data.get("success") is False:
            raise FirecrawlClientError(f"Firecrawl error for {path}: {data}")

        if not isinstance(data, dict):
            raise FirecrawlClientError(f"Unexpected Firecrawl response type for {path}")
        return data

    def map_urls(self, listing_url: str, limit: int = 60) -> list[str]:
        data = self._post(
            "/map",
            {
                "url": listing_url,
                "limit": limit,
            },
        )
        urls = data.get("links") or data.get("urls") or []
        if not isinstance(urls, list):
            return []
        return [str(url).strip() for url in urls if isinstance(url, str) and url.strip()]

    def scrape_product_page(self, product_url: str, schema: dict[str, Any]) -> dict[str, Any]:
        return self._post(
            "/scrape",
            {
                "url": product_url,
                "formats": ["extract", "markdown", "html"],
                "extract": {
                    "schema": schema,
                },
            },
        )

    def scrape_product_page_with_retry(
        self,
        product_url: str,
        schema: dict[str, Any],
        max_retries: int = 2,
        backoff_seconds: float = 1.0,
    ) -> tuple[dict[str, Any], int]:
        attempt = 0
        while True:
            try:
                return self.scrape_product_page(product_url, schema), attempt
            except FirecrawlClientError as exc:
                kind = classify_error_kind(str(exc))
                if kind != "transient" or attempt >= max_retries:
                    raise
                sleep_seconds = backoff_seconds * (2**attempt)
                time.sleep(sleep_seconds)
                attempt += 1
