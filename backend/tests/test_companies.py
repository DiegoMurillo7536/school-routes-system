import logging

import pytest

from tests.api_support import ApiSupport
from tests.bus_support import BusSupport
from tests.company_support import CompanySupport
from tests.constants import (
    ApiConstants,
    BusConstants,
    CompanyConstants,
    SchoolConstants,
)


class TestCompanies:
    """Scenarios for registering companies through the real API and database."""

    def test_s2_1_registering_saves_the_company_and_its_admin_with_their_dates(
        self, database
    ):
        """Registering a company saves it and its administrator with their dates."""
        # Act
        response = ApiSupport.register(CompanySupport.registration())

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
        first = ApiSupport.register(CompanySupport.registration())
        assert first.status_code == 201, first.text
        companies = database.rows(CompanyConstants.COMPANIES_TABLE)
        administrators = database.rows(CompanyConstants.ADMINISTRATORS_TABLE)
        assert (len(companies), len(administrators)) == (1, 1)

        # Act
        response = ApiSupport.register(CompanySupport.other_registration(name))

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
        response = ApiSupport.register(CompanySupport.registration_with({field: value}))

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
        spaces = ApiConstants.OUTER_SPACES
        padded = {field: f"{spaces}{value}{spaces}" for field, value in longest.items()}

        # Act
        response = ApiSupport.register(CompanySupport.registration_with(padded))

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
            response = ApiSupport.register(
                CompanySupport.registration(), raise_app_exceptions=False
            )

        # Assert
        assert response.status_code == 503, response.text
        assert database.rows(CompanyConstants.COMPANIES_TABLE) == []
        assert database.rows(CompanyConstants.ADMINISTRATORS_TABLE) == []

    def test_31_s2_1_the_5_newest_companies_are_listed_with_their_details(
        self, database
    ):
        """Issue 31 S2.1: the 5 newest companies are listed, newest first."""
        # Arrange
        CompanySupport.save_dated_companies(database)

        # Act
        response = ApiSupport.list_companies()

        # Assert
        assert response.status_code == 200, response.text
        assert CompanySupport.with_parsed_dates(
            response.json()
        ) == CompanySupport.newest_companies(database)

    def test_31_s7_1_listing_answers_503_when_the_database_is_unavailable(
        self, database
    ):
        """Issue 31 S7.1: the list answers 503 without any connection details."""
        # Act
        with database.unavailable():
            response = ApiSupport.list_companies(raise_app_exceptions=False)

        # Assert
        assert response.status_code == 503, response.text
        assert response.json() == ApiConstants.UNAVAILABLE_ANSWER

    def test_62_s1_1_only_the_5_newest_companies_with_buses_are_listed(self, database):
        """Issue 62 S1.1: a company without buses takes none of the 5 places."""
        # Arrange
        without_buses = CompanyConstants.COMPANY_WITHOUT_BUSES
        CompanySupport.save_dated_companies(database)
        CompanySupport.save_dated_companies(database, [without_buses])
        BusSupport.save_in_dated_companies(database)

        # Act
        every_company = ApiSupport.list_companies()
        with_buses = ApiSupport.list_companies(with_buses=True)

        # Assert
        assert every_company.status_code == 200, every_company.text
        assert [company["name"] for company in every_company.json()] == [
            without_buses["name"],
            *CompanyConstants.NEWEST_NAMES[:-1],
        ]
        assert with_buses.status_code == 200, with_buses.text
        assert CompanySupport.with_parsed_dates(
            with_buses.json()
        ) == CompanySupport.newest_companies(database)

    def test_62_s2_a_company_registered_on_its_own_has_no_buses(self, database):
        """Issue 62 S2: it is listed as a company, but the schools do not see it."""
        # Act
        response = ApiSupport.register(CompanySupport.registration())

        # Assert
        assert response.status_code == 201, response.text
        BusSupport.assert_nothing_saved(database)
        every_company = ApiSupport.list_companies()
        assert every_company.status_code == 200, every_company.text
        assert [company["name"] for company in every_company.json()] == [
            CompanyConstants.COMPANY["name"]
        ]
        with_buses = ApiSupport.list_companies(with_buses=True)
        assert with_buses.status_code == 200, with_buses.text
        assert with_buses.json() == []

    def test_62_s3_1_a_company_registered_with_a_bus_is_listed_for_the_schools(
        self, database
    ):
        """Issue 62 S3.1: it gets 1 bus with its crew, and a school can choose it."""
        # Act
        response = ApiSupport.register(
            CompanySupport.with_bus(CompanySupport.registration())
        )

        # Assert
        assert response.status_code == 201, response.text
        company_id = response.json()["id"]
        # The whole answer, so it cannot also contain the data of the crew.
        assert response.json() == {
            "id": company_id,
            "name": CompanyConstants.COMPANY["name"],
        }
        bus_id, bus = BusSupport.only_bus_of(database, company_id)
        buses = ApiSupport.list_buses(company_id)
        assert buses.json() == [BusSupport.answered(bus_id, bus)]
        with_buses = ApiSupport.list_companies(with_buses=True)
        assert [company["id"] for company in with_buses.json()] == [company_id]
        school = ApiSupport.create_school(
            {"name": SchoolConstants.NAME, "company_ids": [company_id]}
        )
        assert school.status_code == 201, school.text

    def test_62_s3_1_each_invented_bus_is_valid_different_and_not_logged(
        self, database, caplog
    ):
        """Issue 62 S3.1: the invented data follows the rules of the buses."""
        # Arrange
        registrations = (
            CompanySupport.registration(),
            CompanySupport.other_registration(CompanyConstants.ACCENTED_NAME),
        )
        caplog.set_level(logging.INFO)

        # Act
        responses = [
            ApiSupport.register(CompanySupport.with_bus(registration))
            for registration in registrations
        ]

        # Assert
        assert [response.status_code for response in responses] == [201, 201]
        first, second = (
            BusSupport.only_bus_of(database, response.json()["id"])[1]
            for response in responses
        )
        BusSupport.assert_valid(first)
        BusSupport.assert_valid(second)
        repeated = [
            field
            for field in BusConstants.UNIQUE_FIELDS
            if BusSupport.value_of(first, field) == BusSupport.value_of(second, field)
        ]
        assert repeated == [], "the two buses share values that cannot repeat"
        private = BusSupport.private_values(first, second)
        leaked = [value for value in private if value in caplog.text]
        assert leaked == [], "the log contains the data of the crew"

    def test_62_s4_nothing_is_saved_when_the_bus_cannot_be_saved(self, database):
        """Issue 62 S4: the company and its bus are saved together, or nothing is."""
        # Arrange
        database.fail_inserts(BusConstants.BUSES_TABLE)

        # Act
        response = ApiSupport.register(
            CompanySupport.with_bus(CompanySupport.registration()),
            raise_app_exceptions=False,
        )

        # Assert
        assert response.status_code == 503, response.text
        assert response.json() == ApiConstants.UNAVAILABLE_ANSWER
        assert database.rows(CompanyConstants.COMPANIES_TABLE) == []
        assert database.rows(CompanyConstants.ADMINISTRATORS_TABLE) == []
        BusSupport.assert_nothing_saved(database)

    @pytest.mark.parametrize("field", BusConstants.UNIQUE_FIELDS)
    def test_62_s3_2_other_data_is_invented_when_it_is_taken(
        self, database, monkeypatch, field
    ):
        """Issue 62 S3.2: only the bus with free data is saved, with its company."""
        # Arrange
        _, rows = BusSupport.save_first_bus(database)
        taken_value = BusSupport.value_of(BusSupport.bus(), field)
        (free_bus,) = BusSupport.different_buses(1)
        BusSupport.invent(
            monkeypatch, BusSupport.other_bus_with({field: taken_value}), free_bus
        )
        name = CompanyConstants.ACCENTED_NAME

        # Act
        response = ApiSupport.register(
            CompanySupport.with_bus(CompanySupport.other_registration(name)),
            raise_app_exceptions=False,
        )

        # Assert
        assert response.status_code == 201, response.text
        company_id = response.json()["id"]
        companies = database.rows(CompanyConstants.COMPANIES_TABLE)
        assert [company["name"] for company in companies] == [
            *SchoolConstants.COMPANY_NAMES,
            name,
        ]
        administrators = database.rows(CompanyConstants.ADMINISTRATORS_TABLE)
        assert len(administrators) == len(companies), administrators
        CompanySupport.assert_saved(
            administrators[-1],
            {**CompanyConstants.OTHER_ADMINISTRATOR, "company_id": company_id},
        )
        _, bus = BusSupport.only_bus_of(database, company_id)
        assert bus == free_bus
        # One new row in each table, after the one of the bus saved before.
        saved = BusSupport.saved_rows(database)
        assert [len(saved[table]) for table in BusConstants.TABLES] == [2, 2, 2]
        assert {table: saved[table][:1] for table in BusConstants.TABLES} == rows

    def test_62_s3_2_nothing_is_saved_when_all_the_invented_data_is_taken(
        self, database, monkeypatch, caplog
    ):
        """Issue 62 S3.2: after some tries it answers 503, without private data."""
        # Arrange
        _, rows = BusSupport.save_first_bus(database)
        companies = database.rows(CompanyConstants.COMPANIES_TABLE)
        administrators = database.rows(CompanyConstants.ADMINISTRATORS_TABLE)
        BusSupport.invent(monkeypatch, BusSupport.bus())
        caplog.set_level(logging.INFO)

        # Act
        response = ApiSupport.register(
            CompanySupport.with_bus(
                CompanySupport.other_registration(CompanyConstants.ACCENTED_NAME)
            ),
            raise_app_exceptions=False,
        )

        # Assert
        BusSupport.assert_unavailable(response, caplog.text)
        assert database.rows(CompanyConstants.COMPANIES_TABLE) == companies
        assert database.rows(CompanyConstants.ADMINISTRATORS_TABLE) == administrators
        assert BusSupport.saved_rows(database) == rows
