from collections.abc import Iterator

import pytest

from tests.database_support import PostgresDatabase, PostgresServer

# Keeps pytest's detailed failure messages for asserts outside the test files.
pytest.register_assert_rewrite("tests.company_support")


@pytest.fixture(scope="session")
def postgres_server() -> Iterator[PostgresServer]:
    """Run one throwaway PostgreSQL, only if a test needs a database."""
    with PostgresServer.running() as server:
        yield server


@pytest.fixture(scope="session")
def database_template(postgres_server) -> Iterator[PostgresDatabase]:
    """Migrate one empty database per session, for each test to copy."""
    with postgres_server.new_database() as template:
        template.migrate()
        yield template


@pytest.fixture
def database(
    postgres_server, database_template, monkeypatch
) -> Iterator[PostgresDatabase]:
    """Provide a migrated, empty database that DATABASE_URL points to."""
    with postgres_server.new_database(database_template.name) as migrated:
        monkeypatch.setenv("DATABASE_URL", migrated.url)
        yield migrated


@pytest.fixture
def unmigrated_database(postgres_server) -> Iterator[PostgresDatabase]:
    """Provide a new database without any tables."""
    with postgres_server.new_database() as empty:
        yield empty
