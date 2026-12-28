import os
from collections.abc import Iterator
from contextlib import contextmanager

from sqlalchemy import Engine, create_engine, make_url
from sqlalchemy.exc import IntegrityError, OperationalError
from sqlalchemy.orm import Session
from sqlalchemy.pool import NullPool

from app.constants import DatabaseConstants
from app.exceptions import DatabaseUnavailableError


class Database:
    """The database that DATABASE_URL points to."""

    def engine(self) -> Engine:
        """Create an engine for the current DATABASE_URL."""
        url = make_url(os.environ["DATABASE_URL"])
        return create_engine(
            url,
            connect_args=DatabaseConstants.CONNECT_ARGS_BY_DRIVER.get(
                url.get_driver_name(), {}
            ),
            poolclass=NullPool,
            # Error messages reach the log, and the values can be personal data.
            hide_parameters=True,
        )

    @contextmanager
    def session(self) -> Iterator[Session]:
        """Open a session for one operation and close it afterwards.

        Raises DatabaseUnavailableError if the database cannot be used.
        """
        try:
            with Session(self.engine()) as session:
                yield session
        except OperationalError as error:
            raise DatabaseUnavailableError from error

    def is_reachable(self) -> bool:
        """Try one connection to DATABASE_URL and report whether it opened."""
        try:
            with self.engine().connect():
                return True
        except OperationalError:
            return False

    @staticmethod
    def is_rule_broken(error: IntegrityError, rule: str) -> bool:
        """Tell whether error comes from the index or constraint named rule."""
        # PostgreSQL names the broken rule in the first line of the message. The
        # later lines are skipped because they repeat values sent by the user.
        return rule in str(error.orig).split("\n")[0]
