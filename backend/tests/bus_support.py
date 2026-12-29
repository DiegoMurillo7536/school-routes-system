from itertools import count
from typing import Any

import httpx
import pytest

from app.fake_bus import FakeBus
from app.schemas import BusRequest
from tests.api_support import ApiSupport
from tests.company_support import CompanySupport
from tests.constants import ApiConstants, BusConstants, CompanyConstants
from tests.database_support import PostgresDatabase
from tests.school_support import SchoolSupport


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
    def bus_with(values: dict[str, str]) -> dict[str, Any]:
        """Return a valid request body with values replaced by their field path."""
        return CompanySupport.with_values(BusSupport.bus(), values)

    @staticmethod
    def other_bus_with(values: dict[str, str]) -> dict[str, Any]:
        """Return a body for another bus with values replaced by their field path."""
        body = {
            **BusConstants.OTHER_BUS,
            "conductor": {**BusConstants.OTHER_CONDUCTOR},
            "monitor": {**BusConstants.OTHER_MONITOR},
        }
        return CompanySupport.with_values(body, values)

    @staticmethod
    def invalid_values() -> list[Any]:
        """Return a test case for each field with each value a bus must reject."""
        return [
            *CompanySupport.invalid_values(BusConstants.FIELD_LIMITS),
            pytest.param("color", BusConstants.UNKNOWN_COLOR, id="color-unknown"),
            pytest.param(
                "color", BusConstants.COLOR_IN_CAPITALS, id="color-in-capitals"
            ),
        ]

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
    def save_first_bus(
        database: PostgresDatabase,
    ) -> tuple[int, dict[str, list[dict[str, Any]]]]:
        """Save bus() in one company, and return the id of another one and the rows."""
        first, second, _ = SchoolSupport.register_companies()
        saved = ApiSupport.save_bus(first, BusSupport.bus())
        assert saved.status_code == 201, saved.text
        rows = BusSupport.saved_rows(database)
        assert [len(rows[table]) for table in BusConstants.TABLES] == [1, 1, 1]
        return second, rows

    @staticmethod
    def save(company_id: int, bus: dict[str, Any]) -> dict[str, Any]:
        """Save bus in company_id and return how the API must answer it from then on."""
        saved = ApiSupport.save_bus(company_id, bus)
        assert saved.status_code == 201, saved.text
        return BusSupport.answered(saved.json()["id"], bus)

    @staticmethod
    def insert(
        database: PostgresDatabase, company_id: int, bus: dict[str, Any]
    ) -> None:
        """Save bus straight in database, for the tests that cannot use the API."""
        database.insert(
            BusConstants.BUSES_TABLE,
            {
                **{field: bus[field] for field in BusConstants.BUS},
                "company_id": company_id,
                "conductor_id": database.insert(
                    BusConstants.CONDUCTORS_TABLE, bus["conductor"]
                ),
                "monitor_id": database.insert(
                    BusConstants.MONITORS_TABLE, bus["monitor"]
                ),
            },
        )

    @staticmethod
    def answered(bus_id: int, bus: dict[str, Any]) -> dict[str, Any]:
        """Return how the API must answer bus, once it is saved with bus_id.

        That is its data with its id and, of its crew, only the names.
        """
        return {
            "id": bus_id,
            "plate": bus["plate"],
            "model": bus["model"],
            "color": bus["color"],
            "conductor": {"name": bus["conductor"]["name"]},
            "monitor": {"name": bus["monitor"]["name"]},
        }

    @staticmethod
    def save_in_dated_companies(database: PostgresDatabase) -> None:
        """Save 1 bus in each of DATED_COMPANIES, and a second one in the newest.

        A list that repeats the newest one leaves out the last of the 5.
        """
        ids = {
            row["name"]: row["id"]
            for row in database.rows(CompanyConstants.COMPANIES_TABLE)
        }
        names = [
            *(company["name"] for company in CompanyConstants.DATED_COMPANIES),
            CompanyConstants.NEWEST_NAMES[0],
        ]
        buses = BusSupport.different_buses(len(names))
        for name, bus in zip(names, buses, strict=True):
            BusSupport.save(ids[name], bus)

    @staticmethod
    def different_buses(count: int) -> list[dict[str, Any]]:
        """Return up to 9 bodies that can all be saved, numbered from 1.

        Only the plate and both documents change, because they cannot repeat.
        """
        return [
            BusSupport.other_bus_with(
                {
                    "plate": f"BUS 90{number}",
                    "conductor.document": f"102055510{number}",
                    "monitor.document": f"102055520{number}",
                }
            )
            for number in range(1, count + 1)
        ]

    @staticmethod
    def private_values(*buses: dict[str, Any]) -> list[str]:
        """Return the documents, phones and license numbers of the crews of buses."""
        return [
            person[field]
            for bus in buses
            for person in (bus["conductor"], bus["monitor"])
            for field in BusConstants.PRIVATE_FIELDS
            if field in person
        ]

    @staticmethod
    def invent(monkeypatch: pytest.MonkeyPatch, *buses: dict[str, Any]) -> None:
        """Make the app invent buses in order, and then the last one every time.

        The test fails if the app never stops inventing them.
        """
        attempts = count()

        def create() -> BusRequest:
            """Return the next bus, as a new request."""
            attempt = next(attempts)
            if attempt >= BusConstants.ENDLESS_ATTEMPTS:
                pytest.fail(f"{attempt} buses were invented for one company")
            return BusRequest.model_validate(buses[min(attempt, len(buses) - 1)])

        monkeypatch.setattr(FakeBus, "create", create)

    @staticmethod
    def saved_rows(database: PostgresDatabase) -> dict[str, list[dict[str, Any]]]:
        """Return the saved buses, conductors and monitors, by the name of the table."""
        return {table: database.rows(table) for table in BusConstants.TABLES}

    @staticmethod
    def only_bus_of(
        database: PostgresDatabase, company_id: int
    ) -> tuple[int, dict[str, Any]]:
        """Assert that company_id has only 1 bus, and return its id and its data."""
        return BusSupport.only_bus_in(BusSupport.saved_rows(database), company_id)

    @staticmethod
    def only_bus_in(
        rows: dict[str, list[dict[str, Any]]], company_id: int
    ) -> tuple[int, dict[str, Any]]:
        """Do the same as only_bus_of, with the rows of saved_rows already read.

        The data has the shape of a request body, with the crew that the bus has.
        """
        buses = [
            row
            for row in rows[BusConstants.BUSES_TABLE]
            if row["company_id"] == company_id
        ]
        assert len(buses) == 1, f"buses of the company {company_id}: {buses}"
        bus = buses[0]
        conductors = {row["id"]: row for row in rows[BusConstants.CONDUCTORS_TABLE]}
        monitors = {row["id"]: row for row in rows[BusConstants.MONITORS_TABLE]}
        conductor = conductors[bus["conductor_id"]]
        monitor = monitors[bus["monitor_id"]]
        return bus["id"], {
            **{field: bus[field] for field in BusConstants.BUS},
            "conductor": {field: conductor[field] for field in BusConstants.CONDUCTOR},
            "monitor": {field: monitor[field] for field in BusConstants.MONITOR},
        }

    @staticmethod
    def value_of(bus: dict[str, Any], field: str) -> str:
        """Return the value of bus at the path of field."""
        value: Any = bus
        for key in field.split("."):
            value = value[key]
        return value

    @staticmethod
    def assert_valid(bus: dict[str, Any]) -> None:
        """Assert that bus has every value, as the API would accept and save it."""
        assert bus["color"] in BusConstants.COLORS
        invalid = {
            field: value
            for field, limit in BusConstants.FIELD_LIMITS.items()
            if not (value := BusSupport.value_of(bus, field))
            or value != value.strip()
            or len(value) > limit
        }
        assert invalid == {}

    @staticmethod
    def assert_unavailable(response: httpx.Response, log: str) -> None:
        """Assert that response is the shared 503, without the crew's data in log."""
        assert response.status_code == 503, response.text
        # The whole answer, so it cannot also contain the data of the crew.
        assert response.json() == ApiConstants.UNAVAILABLE_ANSWER
        private = [*BusConstants.CONDUCTOR.values(), *BusConstants.MONITOR.values()]
        leaked = [value for value in private if value in log]
        assert leaked == [], "the log contains the data of the crew"

    @staticmethod
    def assert_nothing_saved(database: PostgresDatabase) -> None:
        """Assert that there are no buses, conductors or monitors."""
        saved = BusSupport.saved_rows(database)
        assert saved == {table: [] for table in BusConstants.TABLES}
