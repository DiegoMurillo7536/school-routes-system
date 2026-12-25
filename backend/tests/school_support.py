from typing import Any

import httpx
import pytest

from tests.api_support import ApiSupport
from tests.company_support import CompanySupport
from tests.constants import ApiConstants, SchoolConstants
from tests.database_support import PostgresDatabase


class SchoolSupport:
    """School data and database reads shared by the school tests."""

    @staticmethod
    def register_companies() -> list[int]:
        """Register COMPANY_NAMES through the API and return their ids in order."""
        ids = []
        for name in SchoolConstants.COMPANY_NAMES:
            response = ApiSupport.register(CompanySupport.other_registration(name))
            assert response.status_code == 201, response.text
            ids.append(response.json()["id"])
        return ids

    @staticmethod
    def invalid_company_ids() -> list[Any]:
        """Return a test case for each choice of companies a school must reject."""
        registered = SchoolConstants.REGISTERED_COMPANY_ID
        return [
            pytest.param([], id="no-companies"),
            pytest.param(
                [registered, SchoolConstants.UNKNOWN_COMPANY_ID], id="unknown-company"
            ),
            pytest.param([registered, registered], id="repeated-company"),
            pytest.param(
                [registered, SchoolConstants.TOO_BIG_COMPANY_ID], id="too-big-company"
            ),
        ]

    @staticmethod
    def invalid_names() -> list[Any]:
        """Return a test case for each name a school must reject."""
        return [
            pytest.param("", id="empty"),
            pytest.param(ApiConstants.OUTER_SPACES, id="only-spaces"),
            pytest.param("x" * (SchoolConstants.NAME_LIMIT + 1), id="too-long"),
        ]

    @staticmethod
    def assert_rejected(response: httpx.Response, database: PostgresDatabase) -> None:
        """Assert that response is an explained 422 and that nothing was saved."""
        assert response.status_code == 422, response.text
        SchoolSupport.assert_explained(response)
        assert database.rows(SchoolConstants.SCHOOLS_TABLE) == []
        assert SchoolSupport.saved_links(database) == []

    @staticmethod
    def assert_explained(response: httpx.Response) -> None:
        """Assert that response has a detail, without any database details."""
        assert response.json().get("detail"), response.text
        answer = response.text.lower()
        revealed = [text for text in SchoolConstants.DATABASE_DETAILS if text in answer]
        assert revealed == [], response.text

    @staticmethod
    def saved_links(database: PostgresDatabase) -> list[tuple[int, int]]:
        """Return the school id and company id of every saved link, sorted."""
        return sorted(
            (row["school_id"], row["company_id"])
            for row in database.rows(SchoolConstants.SCHOOL_COMPANY_TABLE)
        )
