from typing import Any

from tests.company_support import CompanySupport
from tests.constants import BusConstants
from tests.database_support import PostgresDatabase


class BusSupport:
    """Bus data and database reads shared by the bus tests."""

    @staticmethod
    def bus() -> dict[str, Any]:
        """Return a new, valid request body for saving a bus with its crew."""
        return {
            **BusConstants.BUS,
            "conductor": {**BusConstants.CONDUCTOR},
            "monitor": {**BusConstants.MONITOR},
        }

    @staticmethod
    def only_saved(
        database: PostgresDatabase, table: str, expected: dict[str, Any]
    ) -> int:
        """Assert that table has only the expected row, dated, and return its id."""
        rows = database.rows(table)
        assert len(rows) == 1, f"{table}: {rows}"
        CompanySupport.assert_saved(rows[0], expected)
        return rows[0]["id"]

    @staticmethod
    def assert_nothing_saved(database: PostgresDatabase) -> None:
        """Assert that there are no buses, conductors or monitors."""
        saved = {table: database.rows(table) for table in BusConstants.TABLES}
        assert saved == {table: [] for table in BusConstants.TABLES}
