import asyncio
import sqlite3
import subprocess
import sys
from contextlib import closing
from pathlib import Path
from typing import Any

import httpx
import pytest
from pydantic import BaseModel

from app.asgi import app
from tests.constants import CompanyConstants, MigrationConstants


class MigratedDatabase(BaseModel):
    """A temporary SQLite database with the project's real migrations."""

    path: Path

    @property
    def url(self) -> str:
        """Return the DATABASE_URL that points to this database."""
        return f"sqlite:///{self.path}"

    def migrate(self) -> None:
        """Run the real alembic upgrade head, using the current DATABASE_URL."""
        result = subprocess.run(
            [sys.executable, "-m", "alembic", "upgrade", "head"],
            cwd=MigrationConstants.BACKEND_DIR,
            capture_output=True,
            text=True,
            timeout=MigrationConstants.MIGRATION_TIMEOUT_SECONDS,
        )
        assert result.returncode == 0, result.stdout + result.stderr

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


@pytest.fixture
def database(tmp_path, monkeypatch) -> MigratedDatabase:
    """Provide a migrated, empty database that DATABASE_URL points to."""
    migrated = MigratedDatabase(path=tmp_path / "companies.db")
    monkeypatch.setenv("DATABASE_URL", migrated.url)
    migrated.migrate()
    return migrated


class TestCompanies:
    """Scenarios for registering companies through the real API and database."""

    @staticmethod
    def register(company: dict[str, Any]) -> httpx.Response:
        """Send company to the registration endpoint in process."""

        async def send_request() -> httpx.Response:
            """Post the company to the app through an ASGI transport."""
            async with httpx.AsyncClient(
                transport=httpx.ASGITransport(app=app),
                base_url=CompanyConstants.BASE_URL,
            ) as client:
                return await client.post(CompanyConstants.COMPANIES_PATH, json=company)

        return asyncio.run(send_request())

    @staticmethod
    def assert_saved(row: dict[str, Any], expected: dict[str, Any]) -> None:
        """Assert that row has the expected values and both of its dates."""
        assert {column: row.get(column) for column in expected} == expected
        assert row.get("created_at"), f"created_at is not filled in: {row}"
        assert row.get("updated_at"), f"updated_at is not filled in: {row}"

    def test_s2_1_registering_saves_the_company_and_its_admin_with_their_dates(
        self, database
    ):
        """Registering a company saves it and its administrator with their dates."""
        # Arrange
        administrator = {"name": "Laura Gómez", "role": "Coordinadora"}
        company = {"name": "Rutas del Valle", "address": "Calle 45 # 12-30"}

        # Act
        response = self.register({**company, "administrator": administrator})

        # Assert
        assert response.status_code == 201, response.text
        companies = database.rows(CompanyConstants.COMPANIES_TABLE)
        assert len(companies) == 1, companies
        self.assert_saved(companies[0], company)
        company_id = companies[0]["id"]
        assert response.json() == {"id": company_id, "name": company["name"]}

        administrators = database.rows(CompanyConstants.ADMINISTRATORS_TABLE)
        assert len(administrators) == 1, administrators
        self.assert_saved(administrators[0], {**administrator, "company_id": company_id})
