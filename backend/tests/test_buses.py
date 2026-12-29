import logging

import pytest

from tests.api_support import ApiSupport
from tests.bus_support import BusSupport
from tests.constants import (
    ApiConstants,
    BusConstants,
    PostgresConstants,
    SchoolConstants,
)
from tests.school_support import SchoolSupport


class TestBuses:
    """Scenarios for saving buses through the real API and database."""

    def test_58_s2_1_saving_a_bus_saves_it_with_its_conductor_and_its_monitor(
        self, database
    ):
        """Issue 58 S2.1: a bus is saved in its company with its crew."""
        # Arrange
        # Not the first company, so its id differs from those of the other rows.
        _, company_id, _ = SchoolSupport.register_companies()

        # Act
        response = ApiSupport.save_bus(company_id, BusSupport.bus())

        # Assert
        assert response.status_code == 201, response.text
        conductor_id = BusSupport.only_saved(
            database, BusConstants.CONDUCTORS_TABLE, BusConstants.CONDUCTOR
        )
        monitor_id = BusSupport.only_saved(
            database, BusConstants.MONITORS_TABLE, BusConstants.MONITOR
        )
        bus_id = BusSupport.only_saved(
            database,
            BusConstants.BUSES_TABLE,
            {
                **BusConstants.BUS,
                "company_id": company_id,
                "conductor_id": conductor_id,
                "monitor_id": monitor_id,
            },
        )
        # The whole answer, so it cannot also contain the private data of the crew.
        assert response.json() == {
            "id": bus_id,
            **BusConstants.BUS,
            "conductor": {"name": BusConstants.CONDUCTOR["name"]},
            "monitor": {"name": BusConstants.MONITOR["name"]},
        }

    def test_58_s2_1_a_bus_of_an_unknown_company_is_not_saved(self, database):
        """Issue 58 S2.1: a company that is not registered answers 404."""
        # Arrange
        registered = SchoolSupport.register_companies()
        assert SchoolConstants.UNKNOWN_COMPANY_ID not in registered

        # Act
        response = ApiSupport.save_bus(
            SchoolConstants.UNKNOWN_COMPANY_ID,
            BusSupport.bus(),
            raise_app_exceptions=False,
        )

        # Assert
        assert response.status_code == 404, response.text
        assert response.json() == BusConstants.UNKNOWN_COMPANY_ANSWER
        BusSupport.assert_nothing_saved(database)

    @pytest.mark.parametrize(("field", "value"), BusSupport.invalid_values())
    def test_58_s4_1_a_bus_with_an_invalid_field_is_not_saved(
        self, database, field, value
    ):
        """Issue 58 S4.1: one invalid field answers 422 and saves nothing."""
        # Arrange
        company_id, *_ = SchoolSupport.register_companies()

        # Act
        response = ApiSupport.save_bus(
            company_id,
            BusSupport.bus_with({field: value}),
            raise_app_exceptions=False,
        )

        # Assert
        assert response.status_code == 422, response.text
        SchoolSupport.assert_explained(response)
        BusSupport.assert_nothing_saved(database)

    def test_58_s4_1_values_at_their_limit_are_saved_without_outer_spaces(
        self, database
    ):
        """Issue 58 S4.1: outer spaces are removed and do not count for the limits."""
        # Arrange
        company_id, *_ = SchoolSupport.register_companies()
        spaces = ApiConstants.OUTER_SPACES
        longest = {
            field: "x" * limit for field, limit in BusConstants.FIELD_LIMITS.items()
        }
        padded = {field: f"{spaces}{value}{spaces}" for field, value in longest.items()}
        expected = BusSupport.bus_with(longest)
        conductor, monitor = expected.pop("conductor"), expected.pop("monitor")

        # Act
        response = ApiSupport.save_bus(
            company_id, BusSupport.bus_with(padded), raise_app_exceptions=False
        )

        # Assert
        assert response.status_code == 201, response.text
        BusSupport.only_saved(database, BusConstants.BUSES_TABLE, expected)
        BusSupport.only_saved(database, BusConstants.CONDUCTORS_TABLE, conductor)
        BusSupport.only_saved(database, BusConstants.MONITORS_TABLE, monitor)

    @pytest.mark.parametrize("color", BusConstants.COLORS)
    def test_58_s4_1_a_bus_of_each_color_is_saved(self, database, color):
        """Issue 58 S4.1: every color that the page offers is accepted."""
        # Arrange
        company_id, *_ = SchoolSupport.register_companies()

        # Act
        response = ApiSupport.save_bus(
            company_id,
            BusSupport.bus_with({"color": color}),
            raise_app_exceptions=False,
        )

        # Assert
        assert response.status_code == 201, response.text
        BusSupport.only_saved(
            database, BusConstants.BUSES_TABLE, {**BusConstants.BUS, "color": color}
        )

    @pytest.mark.parametrize("plate", BusConstants.REPEATED_PLATES)
    def test_58_s5_1_a_bus_with_a_saved_plate_is_not_saved(self, database, plate):
        """Issue 58 S5.1: repeating a plate answers 409 and saves nothing new."""
        # Arrange
        other_company_id, rows = BusSupport.save_first_bus(database)

        # Act
        response = ApiSupport.save_bus(
            other_company_id,
            BusSupport.other_bus_with({"plate": plate}),
            raise_app_exceptions=False,
        )

        # Assert
        assert response.status_code == 409, response.text
        assert response.json() == BusConstants.PLATE_TAKEN_ANSWER
        assert BusSupport.saved_rows(database) == rows

    @pytest.mark.parametrize("field", BusConstants.DOCUMENT_TAKEN_ANSWERS)
    def test_58_s6_1_a_bus_with_a_saved_document_is_not_saved(
        self, database, caplog, field
    ):
        """Issue 58 S6.1: repeating a document answers 409 and saves nothing new."""
        # Arrange
        other_company_id, rows = BusSupport.save_first_bus(database)
        person, key = field.split(".")
        document = BusSupport.bus()[person][key]
        caplog.set_level(logging.INFO)

        # Act
        response = ApiSupport.save_bus(
            other_company_id,
            BusSupport.other_bus_with({field: document}),
            raise_app_exceptions=False,
        )

        # Assert
        assert response.status_code == 409, response.text
        # The whole answer, so it cannot also contain the document.
        assert response.json() == BusConstants.DOCUMENT_TAKEN_ANSWERS[field]
        assert BusSupport.saved_rows(database) == rows
        assert document not in caplog.text, "the log contains the document"

    def test_58_s6_1_a_conductor_and_a_monitor_may_share_a_document(self, database):
        """Issue 58 S6.1: documents only repeat among conductors or among monitors."""
        # Arrange
        other_company_id, _ = BusSupport.save_first_bus(database)

        # Act
        response = ApiSupport.save_bus(
            other_company_id,
            BusSupport.other_bus_with(
                {
                    "conductor.document": BusConstants.MONITOR["document"],
                    "monitor.document": BusConstants.CONDUCTOR["document"],
                }
            ),
            raise_app_exceptions=False,
        )

        # Assert
        assert response.status_code == 201, response.text

    def test_58_s7_1_saving_answers_503_when_the_database_is_unavailable(
        self, database, caplog
    ):
        """Issue 58 S7.1: without a database, saving answers 503 and saves nothing."""
        # Arrange
        company_id, *_ = SchoolSupport.register_companies()
        caplog.set_level(logging.INFO)

        # Act
        with database.unavailable():
            response = ApiSupport.save_bus(
                company_id, BusSupport.bus(), raise_app_exceptions=False
            )

        # Assert
        BusSupport.assert_unavailable(response, caplog.text)
        BusSupport.assert_nothing_saved(database)

    @pytest.mark.parametrize("table", BusConstants.TABLES)
    def test_58_s7_1_saving_answers_503_when_an_insert_fails(
        self, database, caplog, table
    ):
        """Issue 58 S7.1: a failed insert answers 503, logs its cause, saves nothing."""
        # Arrange
        company_id, *_ = SchoolSupport.register_companies()
        database.fail_inserts(table)
        caplog.set_level(logging.INFO)

        # Act
        response = ApiSupport.save_bus(
            company_id, BusSupport.bus(), raise_app_exceptions=False
        )

        # Assert: the captured text includes the traceback of the cause.
        BusSupport.assert_unavailable(response, caplog.text)
        assert PostgresConstants.DISK_FULL_MESSAGE in caplog.text
        BusSupport.assert_nothing_saved(database)

    def test_60_s4_1_the_buses_of_a_company_are_listed_newest_first(
        self, database, caplog
    ):
        """Issue 60 S4.1: a company gets only its buses, without private data."""
        # Arrange
        company_id, empty_company_id, other_company_id = (
            SchoolSupport.register_companies()
        )
        older_bus = BusSupport.bus()
        newer_bus = BusSupport.other_bus_with({})
        foreign_bus = BusSupport.other_bus_with(BusConstants.THIRD_BUS_VALUES)
        older = BusSupport.save(company_id, older_bus)
        newer = BusSupport.save(company_id, newer_bus)
        BusSupport.save(other_company_id, foreign_bus)
        caplog.set_level(logging.INFO)

        # Act
        response = ApiSupport.list_buses(company_id)
        empty_response = ApiSupport.list_buses(empty_company_id)

        # Assert
        assert response.status_code == 200, response.text
        # The whole answer, so it cannot also contain the private data of the crew.
        assert response.json() == [newer, older]
        assert empty_response.status_code == 200, empty_response.text
        assert empty_response.json() == []
        private = BusSupport.private_values(older_bus, newer_bus, foreign_bus)
        leaked = [value for value in private if value in caplog.text]
        assert leaked == [], "the log contains the data of the crew"

    def test_60_s5_only_the_5_newest_buses_are_listed(self, database):
        """Issue 60 S5: a company with 6 buses gets the newest 5, newest first."""
        # Arrange
        company_id, *_ = SchoolSupport.register_companies()
        buses = BusSupport.different_buses(BusConstants.LISTED_BUSES + 1)
        _oldest, *newest = [BusSupport.save(company_id, bus) for bus in buses]

        # Act
        response = ApiSupport.list_buses(company_id)

        # Assert
        assert response.status_code == 200, response.text
        assert response.json() == newest[::-1]

    def test_60_s7_1_listing_answers_503_when_the_database_is_unavailable(
        self, database
    ):
        """Issue 60 S7.1: the list answers 503 without any connection details."""
        # Arrange
        company_id, *_ = SchoolSupport.register_companies()

        # Act
        with database.unavailable():
            response = ApiSupport.list_buses(company_id, raise_app_exceptions=False)

        # Assert
        assert response.status_code == 503, response.text
        assert response.json() == ApiConstants.UNAVAILABLE_ANSWER
