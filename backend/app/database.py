import os

from sqlalchemy import Engine, create_engine, make_url
from sqlalchemy.exc import OperationalError
from sqlalchemy.pool import NullPool

from app.constants import DatabaseConstants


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

    def is_reachable(self) -> bool:
        """Try one connection to DATABASE_URL and report whether it opened."""
        try:
            with self.engine().connect():
                return True
        except OperationalError:
            return False
