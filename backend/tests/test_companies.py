import asyncio
import os
import shutil
import sqlite3
import subprocess
import sys
from collections.abc import Iterator
from contextlib import closing, contextmanager
from pathlib import Path
from typing import Any

import httpx
import pytest
from pydantic import BaseModel

from app.asgi import app
from tests.company_support import CompanySupport
from tests.constants import CompanyConstants, MigrationConstants


class MigratedDatabase(BaseModel):
    """A temporary SQLite database with the project's real migrations."""

    path: Path

    @property
    def url(self) -> str:
        """Return the DATABASE_URL that points to this database."""
        return f"sqlite:///{self.path}"

    def migrate(self) -> None:
        """Run the real alembic upgrade head on this database."""
        result = subprocess.run(
            [sys.executable, "-m", "alembic", "upgrade", "head"],
            cwd=MigrationConstants.BACKEND_DIR,
            env={**os.environ, "DATABASE_URL": self.url},
            capture_output=True,
            text=True,
            timeout=MigrationConstants.MIGRATION_TIMEOUT_SECONDS,
        )
        assert result.returncode == 0, result.stdout + result.stderr

    def copy_to(self, path: Path) -> MigratedDatabase:
        """Copy this database to path and return the copy."""
        shutil.copyfile(self.path, path)
        return MigratedDatabase(path=path)

    @contextmanager
    def unavailable(self) -> Iterator[None]:
        """Move this database's folder away for a while, so it cannot be opened."""
        folder = self.path.parent
        # Moving only the file would let SQLite create a new, empty database.
        moved = folder.rename(folder.with_name(f"{folder.name}-unavailable"))
        try:
            yield
        finally:
            moved.rename(folder)

    def rows(self, table: str) -> list[dict[str, Any]]:
        """Return every row of table, failing the test if the table is missing."""
        with closing(sqlite3.connect(self.path)) as connection:
            connection.row_factory = sqlite3.Row
            found = connection.execute(
                "SELECT name FROM sqlite_master WHERE type = 'table'"
            ).fetchall()
            tables = [row["name"] for row in found]
            assert table in tables, f"no {table} table after migrating, only {tables}"
            return [dict(row) for row in connection.execute(f"SELECT * FROM {table}")]


@pytest.fixture(scope="session")
def database_template(tmp_path_factory) -> MigratedDatabase:
    """Migrate one empty database per session, for each test to copy."""
    template = MigratedDatabase(
        path=tmp_path_factory.mktemp("template") / "template.db"
    )
    template.migrate()
    return template


@pytest.fixture
def database(database_template, tmp_path, monkeypatch) -> MigratedDatabase:
    """Provide a migrated, empty database that DATABASE_URL points to."""
    migrated = database_template.copy_to(tmp_path / "companies.db")
    monkeypatch.setenv("DATABASE_URL", migrated.url)
    return migrated


class TestCompanies:
    """Scenarios for registering companies through the real API and database."""

    @staticmethod
    def register(
        company: dict[str, Any], *, raise_app_exceptions: bool = True
    ) -> httpx.Response:
        """Send company to the registration endpoint in process.

        Without raise_app_exceptions, an unhandled error is answered with a 500,
        as a real server does.
        """

        async def send_request() -> httpx.Response:
            """Post the company to the app through an ASGI transport."""
            async with httpx.AsyncClient(
                transport=httpx.ASGITransport(
                    app=app, raise_app_exceptions=raise_app_exceptions
                ),
                base_url=CompanyConstants.BASE_URL,
            ) as client:
                return await client.post(CompanyConstants.COMPANIES_PATH, json=company)

        return asyncio.run(send_request())

    def test_s2_1_registering_saves_the_company_and_its_admin_with_their_dates(
        self, database
    ):
        """Registering a company saves it and its administrator with their dates."""
        # Act
        response = self.register(CompanySupport.registration())

        # Assert
        assert response.status_code == 201, response.text
        companies = database.rows(CompanyConstants.COMPANIES_TABLE)
        assert len(companies) == 1, companies
        CompanySupport.assert_saved(companies[0], CompanyConstants.COMPANY)
        company_id = companies[0]["id"]
        assert response.json() == {
            "id": company_id,
            "name": CompanyConstants.COMPANY["name"],
        }

        administrators = database.rows(CompanyConstants.ADMINISTRATORS_TABLE)
        assert len(administrators) == 1, administrators
        CompanySupport.assert_saved(
            administrators[0],
            {**CompanyConstants.ADMINISTRATOR, "company_id": company_id},
        )

    @pytest.mark.parametrize("name", CompanyConstants.REPEATED_NAMES)
    def test_s5_1_a_company_with_a_registered_name_is_not_saved(self, database, name):
        """Repeating a registered name answers 409 and saves nothing new."""
        # Arrange
        first = self.register(CompanySupport.registration())
        assert first.status_code == 201, first.text
        companies = database.rows(CompanyConstants.COMPANIES_TABLE)
        administrators = database.rows(CompanyConstants.ADMINISTRATORS_TABLE)
        assert (len(companies), len(administrators)) == (1, 1)

        # Act
        response = self.register(CompanySupport.other_registration(name))

        # Assert
        assert response.status_code == 409, response.text
        assert database.rows(CompanyConstants.COMPANIES_TABLE) == companies
        assert database.rows(CompanyConstants.ADMINISTRATORS_TABLE) == administrators

    @pytest.mark.parametrize(("field", "value"), CompanySupport.invalid_values())
    def test_s6_1_a_company_with_an_invalid_field_is_not_saved(
        self, database, field, value
    ):
        """Sending one invalid field answers 422 and saves nothing."""
        # Act
        response = self.register(CompanySupport.registration_with({field: value}))

        # Assert
        assert response.status_code == 422, response.text
        assert database.rows(CompanyConstants.COMPANIES_TABLE) == []
        assert database.rows(CompanyConstants.ADMINISTRATORS_TABLE) == []

    def test_s6_1_values_at_their_limit_are_saved_without_outer_spaces(self, database):
        """Outer spaces do not count towards the limits and are not saved."""
        # Arrange
        longest = {
            field: "x" * limit for field, limit in CompanyConstants.FIELD_LIMITS.items()
        }
        spaces = CompanyConstants.OUTER_SPACES
        padded = {
            field: f"{spaces}{value}{spaces}" for field, value in longest.items()
        }

        # Act
        response = self.register(CompanySupport.registration_with(padded))

        # Assert
        assert response.status_code == 201, response.text
        companies = database.rows(CompanyConstants.COMPANIES_TABLE)
        assert len(companies) == 1, companies
        CompanySupport.assert_saved(
            companies[0], {"name": longest["name"], "address": longest["address"]}
        )
        administrators = database.rows(CompanyConstants.ADMINISTRATORS_TABLE)
        assert len(administrators) == 1, administrators
        CompanySupport.assert_saved(
            administrators[0],
            {
                "company_id": companies[0]["id"],
                "name": longest["administrator.name"],
                "role": longest["administrator.role"],
            },
        )

    def test_s7_1_nothing_is_saved_when_the_database_is_unavailable(self, database):
        """Registering without a database answers 503 and saves nothing."""
        # Act
        with database.unavailable():
            response = self.register(
                CompanySupport.registration(), raise_app_exceptions=False
            )

        # Assert
        assert response.status_code == 503, response.text
        assert database.rows(CompanyConstants.COMPANIES_TABLE) == []
        assert database.rows(CompanyConstants.ADMINISTRATORS_TABLE) == []
