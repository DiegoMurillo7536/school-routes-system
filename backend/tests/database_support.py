import os
import subprocess
import sys
import time
import uuid
from collections.abc import Iterator
from concurrent.futures import Future
from contextlib import contextmanager
from typing import Any

import psycopg
import pytest
from psycopg import sql
from psycopg.rows import dict_row
from pydantic import BaseModel

from tests.constants import MigrationConstants, PostgresConstants


class PostgresServer(BaseModel):
    """A throwaway PostgreSQL container, separate from the Compose project."""

    container: str
    port: int | None = None

    @classmethod
    @contextmanager
    def running(cls) -> Iterator[PostgresServer]:
        """Start a new server and always remove it, even if it fails to start."""
        image = cls.compose_image()
        server = cls(container=f"{PostgresConstants.NAME_PREFIX}{uuid.uuid4().hex[:8]}")
        try:
            server.start(image)
            yield server
        finally:
            removed = server.docker("rm", "--force", "--volumes", server.container)
        # Only reached without an earlier error, which this one must not hide.
        assert removed.returncode == 0, (
            f"could not remove {server.container}\n{removed.stderr}"
        )

    @staticmethod
    def docker(
        *arguments: str, timeout: int = PostgresConstants.COMMAND_TIMEOUT_SECONDS
    ) -> subprocess.CompletedProcess[str]:
        """Run a docker command, failing the test if Docker is not installed."""
        try:
            return subprocess.run(
                ["docker", *arguments], capture_output=True, text=True, timeout=timeout
            )
        except FileNotFoundError:
            pytest.fail(PostgresConstants.DOCKER_REQUIRED_MESSAGE)

    @classmethod
    def compose_image(cls) -> str:
        """Return the image of the db service, so tests use the app's version."""
        # .env.example fills in the other values, because .env may not exist.
        result = cls.docker(
            "compose",
            "--file",
            str(PostgresConstants.COMPOSE_FILE),
            "--env-file",
            str(PostgresConstants.ENV_EXAMPLE_FILE),
            "config",
            "--images",
            PostgresConstants.COMPOSE_SERVICE,
        )
        assert result.returncode == 0, (
            f"{PostgresConstants.DOCKER_REQUIRED_MESSAGE}\n{result.stderr}"
        )
        return result.stdout.strip()

    def start(self, image: str) -> None:
        """Start the container on a free local port and wait until it is ready."""
        settings = [
            argument
            for setting in PostgresConstants.FAST_SETTINGS
            for argument in ("-c", setting)
        ]
        started = self.docker(
            "run",
            "--rm",
            "--detach",
            "--name",
            self.container,
            "--publish",
            f"{PostgresConstants.HOST}::{PostgresConstants.CONTAINER_PORT}",
            "--tmpfs",
            PostgresConstants.DATA_FOLDER,
            "--env",
            f"POSTGRES_USER={PostgresConstants.USER}",
            "--env",
            f"POSTGRES_PASSWORD={PostgresConstants.PASSWORD}",
            image,
            *settings,
            timeout=PostgresConstants.RUN_TIMEOUT_SECONDS,
        )
        assert started.returncode == 0, (
            f"{PostgresConstants.DOCKER_REQUIRED_MESSAGE}\n{started.stderr}"
        )
        published = self.docker(
            "port", self.container, f"{PostgresConstants.CONTAINER_PORT}/tcp"
        )
        assert published.returncode == 0, f"{published.stderr}\n{self.logs()}"
        self.port = int(published.stdout.strip().rpartition(":")[2])
        self.wait_until_ready()

    def wait_until_ready(self) -> None:
        """Wait until the server accepts a TCP connection, or fail with its logs."""
        # A real connection is needed: during setup the image runs a temporary
        # server on the Unix socket only, while Docker already opens the port.
        deadline = time.monotonic() + PostgresConstants.READY_TIMEOUT_SECONDS
        last_error = None
        while time.monotonic() < deadline:
            try:
                self.connect().close()
                return
            except psycopg.OperationalError as error:
                last_error = error
                time.sleep(PostgresConstants.POLL_INTERVAL_SECONDS)
        pytest.fail(
            f"PostgreSQL was not ready in {PostgresConstants.READY_TIMEOUT_SECONDS}s, "
            f"last error: {last_error}\n{self.logs()}"
        )

    def logs(self) -> str:
        """Return the container's logs for failure messages."""
        result = self.docker("logs", self.container)
        return result.stdout + result.stderr

    def connect(
        self, database: str = PostgresConstants.ADMIN_DATABASE, **options: Any
    ) -> psycopg.Connection[Any]:
        """Open a connection to database on this server."""
        return psycopg.connect(
            host=PostgresConstants.HOST,
            port=self.port,
            user=PostgresConstants.USER,
            password=PostgresConstants.PASSWORD,
            dbname=database,
            connect_timeout=PostgresConstants.CONNECT_TIMEOUT_SECONDS,
            **options,
        )

    def administer(self, statement: str, *names: str) -> None:
        """Run statement outside a transaction, with names as its identifiers."""
        query = sql.SQL(statement).format(*map(sql.Identifier, names))
        with self.connect(autocommit=True) as connection:
            connection.execute(query)

    @contextmanager
    def new_database(
        self, template: str = PostgresConstants.EMPTY_TEMPLATE
    ) -> Iterator[PostgresDatabase]:
        """Create a database as a copy of template and drop it afterwards."""
        database = PostgresDatabase(server=self, name=f"test_{uuid.uuid4().hex[:8]}")
        self.administer("CREATE DATABASE {} TEMPLATE {}", database.name, template)
        try:
            yield database
        finally:
            self.administer("DROP DATABASE {} WITH (FORCE)", database.name)


class PostgresDatabase(BaseModel):
    """One temporary database on the throwaway server."""

    server: PostgresServer
    name: str

    @property
    def url(self) -> str:
        """Return the DATABASE_URL that points to this database."""
        return (
            f"postgresql+psycopg://{PostgresConstants.USER}:{PostgresConstants.PASSWORD}"
            f"@{PostgresConstants.HOST}:{self.server.port}/{self.name}"
        )

    def connect(self, **options: Any) -> psycopg.Connection[Any]:
        """Open a connection to this database."""
        return self.server.connect(self.name, **options)

    def migrate(self, revision: str = MigrationConstants.LAST_REVISION) -> None:
        """Run the real alembic upgrade on this database, up to revision."""
        result = subprocess.run(
            [sys.executable, "-m", "alembic", "upgrade", revision],
            cwd=MigrationConstants.BACKEND_DIR,
            env={**os.environ, "DATABASE_URL": self.url},
            capture_output=True,
            text=True,
            timeout=MigrationConstants.MIGRATION_TIMEOUT_SECONDS,
        )
        assert result.returncode == 0, result.stdout + result.stderr

    @contextmanager
    def unavailable(self) -> Iterator[None]:
        """Make this database reject new connections for a while."""
        self.server.administer("ALTER DATABASE {} ALLOW_CONNECTIONS false", self.name)
        try:
            yield
        finally:
            self.server.administer(
                "ALTER DATABASE {} ALLOW_CONNECTIONS true", self.name
            )

    def fail_inserts(self, table: str) -> None:
        """Make every insert into table fail as if the disk were full."""
        script = sql.SQL(PostgresConstants.FAIL_INSERTS_SCRIPT).format(
            code=sql.Literal(PostgresConstants.DISK_FULL_CODE),
            message=sql.Literal(PostgresConstants.DISK_FULL_MESSAGE),
            table=sql.Identifier(table),
        )
        with self.connect() as connection:
            connection.execute(script)

    def insert(self, table: str, values: dict[str, Any]) -> int:
        """Save one row with values in table and return its id."""
        with self.inserting(table, values) as row_id:
            return row_id

    @contextmanager
    def inserting(self, table: str, values: dict[str, Any]) -> Iterator[int]:
        """Insert one row, give its id, and commit it only when the block ends."""
        query = sql.SQL("INSERT INTO {} ({}) VALUES ({}) RETURNING id").format(
            sql.Identifier(table),
            sql.SQL(", ").join(map(sql.Identifier, values)),
            sql.SQL(", ").join(map(sql.Literal, values.values())),
        )
        with self.connect(row_factory=dict_row) as connection:
            yield connection.execute(query).fetchone()["id"]

    def wait_until_blocked(self, request: Future[Any], timeout: float) -> None:
        """Wait until request waits for a lock in this database, or is finished."""
        deadline = time.monotonic() + timeout
        with self.connect(row_factory=dict_row, autocommit=True) as connection:
            while time.monotonic() < deadline:
                row = connection.execute(PostgresConstants.LOCK_WAIT_QUERY).fetchone()
                if row["waiting"] or request.done():
                    return
                time.sleep(PostgresConstants.POLL_INTERVAL_SECONDS)
        pytest.fail(f"the request neither waited nor finished in {timeout}s")

    def rows(self, table: str) -> list[dict[str, Any]]:
        """Return every row of table, failing the test if the table is missing."""
        with self.connect(row_factory=dict_row) as connection:
            found = connection.execute(
                "SELECT tablename FROM pg_tables WHERE schemaname = 'public'"
            ).fetchall()
            tables = [row["tablename"] for row in found]
            assert table in tables, f"no {table} table after migrating, only {tables}"
            query = sql.SQL("SELECT * FROM {}").format(sql.Identifier(table))
            return connection.execute(query).fetchall()
