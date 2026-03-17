"""Retailer connectors must remain API-key gated stubs for compliance."""

from dataclasses import dataclass
from typing import Final


RESTRICTED_MESSAGE: Final[str] = (
    "Retailer connector execution is disabled until official API/feed keys are provided."
)


@dataclass(frozen=True)
class RetailerConnectorRequest:
    retailer_name: str
    query: str
    api_key_present: bool = False


class RetailerConnectorStubError(RuntimeError):
    """Raised when a restricted retailer connector is requested."""


def fetch_listing_stub(request: RetailerConnectorRequest) -> None:
    """Compliance-safe stub. Never scrape or bypass access controls."""
    if not request.api_key_present:
        raise RetailerConnectorStubError(RESTRICTED_MESSAGE)

    raise RetailerConnectorStubError(
        "Connector implementations are intentionally disabled in MVP. Use seeded fixtures instead."
    )
