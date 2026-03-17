from __future__ import annotations

from catalog_scraper.firecrawl_client import FirecrawlClient
from catalog_scraper.firecrawl_client import FirecrawlClientError, classify_error_kind


def test_error_kind_classification() -> None:
    assert classify_error_kind("TimeoutError: The read operation timed out") == "transient"
    assert classify_error_kind("HTTP 503 for /scrape") == "transient"
    assert classify_error_kind("HTTP 401 for /scrape") == "hard"


def test_retry_wrapper_retries_transient_errors() -> None:
    class FakeClient(FirecrawlClient):
        calls = 0

        def scrape_product_page(self, product_url: str, schema: dict[str, object]) -> dict[str, object]:
            self.calls += 1
            if self.calls < 3:
                raise FirecrawlClientError("TimeoutError: The read operation timed out")
            return {"success": True, "data": {"extract": {"product_name": "ok"}}}

    client = FakeClient(api_key="x")
    response, retry_count = client.scrape_product_page_with_retry(
        "https://example.com/product", {"type": "object"}, max_retries=3, backoff_seconds=0
    )
    assert retry_count == 2
    assert response["success"] is True
