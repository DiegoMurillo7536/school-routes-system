from typing import Any

import pytest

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
    def registration_with(values: dict[str, str]) -> dict[str, Any]:
        """Return a valid request body with values replaced by their field path."""
        body = CompanySupport.registration()
        for field, value in values.items():
            *parents, key = field.split(".")
            target = body
            for parent in parents:
                target = target[parent]
            target[key] = value
        return body

    @staticmethod
    def invalid_values() -> list[Any]:
        """Return a test case for each field with each value it must reject."""
        return [
            pytest.param(field, value, id=f"{field}-{reason}")
            for field, limit in CompanyConstants.FIELD_LIMITS.items()
            for reason, value in (
                ("empty", ""),
                ("only-spaces", CompanyConstants.OUTER_SPACES),
                ("too-long", "x" * (limit + 1)),
            )
        ]

    @staticmethod
    def assert_saved(row: dict[str, Any], expected: dict[str, Any]) -> None:
        """Assert that row has the expected values and both of its dates."""
        assert {column: row.get(column) for column in expected} == expected
        assert row.get("created_at"), f"created_at is not filled in: {row}"
        assert row.get("updated_at"), f"updated_at is not filled in: {row}"
