from collections.abc import Iterable
from datetime import datetime
from typing import Any

import pytest

from tests.constants import ApiConstants, CompanyConstants
from tests.database_support import PostgresDatabase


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
    def with_bus(registration: dict[str, Any]) -> dict[str, Any]:
        """Return a copy of registration that also asks for an invented bus."""
        return {**registration, "with_bus": True}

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
        return CompanySupport.with_values(CompanySupport.registration(), values)

    @staticmethod
    def with_values(body: dict[str, Any], values: dict[str, str]) -> dict[str, Any]:
        """Return body after replacing values in it by their field path."""
        for field, value in values.items():
            *parents, key = field.split(".")
            target = body
            for parent in parents:
                target = target[parent]
            target[key] = value
        return body

    @staticmethod
    def invalid_values(
        field_limits: dict[str, int] = CompanyConstants.FIELD_LIMITS,
    ) -> list[Any]:
        """Return a test case for each field with each value it must reject.

        The fields are those of field_limits, which are a company's by default.
        """
        return [
            pytest.param(field, value, id=f"{field}-{reason}")
            for field, limit in field_limits.items()
            for reason, value in (
                ("empty", ""),
                ("only-spaces", ApiConstants.OUTER_SPACES),
                ("too-long", "x" * (limit + 1)),
            )
        ]

    @staticmethod
    def assert_saved(row: dict[str, Any], expected: dict[str, Any]) -> None:
        """Assert that row has the expected values and both of its dates."""
        assert {column: row.get(column) for column in expected} == expected
        assert row.get("created_at"), f"created_at is not filled in: {row}"
        assert row.get("updated_at"), f"updated_at is not filled in: {row}"

    @staticmethod
    def save_dated_companies(
        database: PostgresDatabase,
        companies: Iterable[dict[str, Any]] = CompanyConstants.DATED_COMPANIES,
    ) -> None:
        """Save companies straight in database, to control their dates.

        They are DATED_COMPANIES by default.
        """
        administrators = []
        for company in companies:
            company_id = database.insert(
                CompanyConstants.COMPANIES_TABLE,
                {
                    column: company[column]
                    for column in ("name", "address", "created_at")
                },
            )
            administrators.append(
                {**company["administrator"], "company_id": company_id}
            )
        # Saved in reverse, so no administrator has the same id as its company.
        for administrator in reversed(administrators):
            database.insert(CompanyConstants.ADMINISTRATORS_TABLE, administrator)

    @staticmethod
    def newest_companies(database: PostgresDatabase) -> list[dict[str, Any]]:
        """Return the 5 newest companies as listed, with their saved id and date."""
        saved = {
            row["name"]: row for row in database.rows(CompanyConstants.COMPANIES_TABLE)
        }
        companies = {
            company["name"]: company for company in CompanyConstants.DATED_COMPANIES
        }
        return [
            {
                **companies[name],
                "id": saved[name]["id"],
                "created_at": saved[name]["created_at"],
            }
            for name in CompanyConstants.NEWEST_NAMES
        ]

    @staticmethod
    def with_parsed_dates(companies: list[dict[str, Any]]) -> list[dict[str, Any]]:
        """Return listed companies with created_at read as an ISO 8601 date-time.

        One without a time zone stays without it, so it never equals a saved date.
        """
        return [
            {**company, "created_at": datetime.fromisoformat(company["created_at"])}
            for company in companies
        ]
