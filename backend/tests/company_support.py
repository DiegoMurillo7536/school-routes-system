from typing import Any

from tests.constants import CompanyConstants


class CompanySupport:
    """Company data and assertions shared by the unit and end-to-end tests."""

    @staticmethod
    def registration() -> dict[str, Any]:
        """Return a new, valid request body for registering a company."""
        return {
            **CompanyConstants.COMPANY,
            "administrator": {**CompanyConstants.ADMINISTRATOR},
        }

    @staticmethod
    def other_registration(name: str) -> dict[str, Any]:
        """Return a request body for name with another address and administrator."""
        return {
            "name": name,
            "address": CompanyConstants.OTHER_ADDRESS,
            "administrator": {**CompanyConstants.OTHER_ADMINISTRATOR},
        }

    @staticmethod
    def assert_saved(row: dict[str, Any], expected: dict[str, Any]) -> None:
        """Assert that row has the expected values and both of its dates."""
        assert {column: row.get(column) for column in expected} == expected
        assert row.get("created_at"), f"created_at is not filled in: {row}"
        assert row.get("updated_at"), f"updated_at is not filled in: {row}"
