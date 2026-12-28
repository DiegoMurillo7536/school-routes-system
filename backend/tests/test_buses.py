from tests.api_support import ApiSupport
from tests.bus_support import BusSupport
from tests.constants import BusConstants, SchoolConstants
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
