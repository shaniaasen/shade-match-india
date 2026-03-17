import pytest

from retailer_connectors import (
    RESTRICTED_MESSAGE,
    RetailerConnectorRequest,
    RetailerConnectorStubError,
    fetch_listing_stub,
)


def test_connector_requires_api_key() -> None:
    with pytest.raises(RetailerConnectorStubError) as exc_info:
        fetch_listing_stub(RetailerConnectorRequest(retailer_name="Nykaa", query="True Tan 04"))

    assert RESTRICTED_MESSAGE in str(exc_info.value)
