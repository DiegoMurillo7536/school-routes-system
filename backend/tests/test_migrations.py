from tests.bus_support import BusSupport
from tests.company_support import CompanySupport
from tests.constants import (
    BusConstants,
    CompanyConstants,
    MigrationConstants,
    SchoolChoiceConstants,
    StudentConstants,
)
from tests.school_choice_support import SchoolChoiceSupport


class TestMigrations:
    """Scenarios for updating a database that already has data."""

    def test_62_s5_each_company_without_buses_gets_one(self, postgres_server):
        """Issue 62 S5: the update adds 1 bus with its crew, only where none is."""
        with postgres_server.new_database() as database:
            # Arrange
            database.migrate(MigrationConstants.REVISION_WITHOUT_FAKE_BUSES)
            names = (
                MigrationConstants.COMPANY_WITH_BUS,
                *MigrationConstants.COMPANIES_WITHOUT_BUSES,
            )
            company_with_bus, *companies_without_buses = [
                database.insert(
                    CompanyConstants.COMPANIES_TABLE,
                    {"name": name, "address": CompanyConstants.OTHER_ADDRESS},
                )
                for name in names
            ]
            BusSupport.insert(database, company_with_bus, BusSupport.bus())
            companies = database.rows(CompanyConstants.COMPANIES_TABLE)
            rows_before = BusSupport.saved_rows(database)

            # Act
            database.migrate()

            # Assert
            rows_after = BusSupport.saved_rows(database)
            new_buses = [
                BusSupport.only_bus_in(rows_after, company_id)[1]
                for company_id in companies_without_buses
            ]
            for bus in new_buses:
                BusSupport.assert_valid(bus)
            _, kept_bus = BusSupport.only_bus_in(rows_after, company_with_bus)
            for field in BusConstants.UNIQUE_FIELDS:
                values = {
                    BusSupport.value_of(bus, field) for bus in (kept_bus, *new_buses)
                }
                assert len(values) == len(names), f"{field} is repeated"
            for table in BusConstants.TABLES:
                # Nobody is left over, and the rows saved before are the same.
                assert len(rows_after[table]) == len(names), table
                assert rows_before[table][0] in rows_after[table], table
                for row in rows_after[table]:
                    CompanySupport.assert_saved(row, {})
            assert database.rows(CompanyConstants.COMPANIES_TABLE) == companies

    def test_71_s1_a_saved_student_keeps_its_data_and_has_no_bus(self, postgres_server):
        """Issue 71 S1: the update adds an empty bus to the students already saved."""
        with postgres_server.new_database() as database:
            # Arrange
            database.migrate(MigrationConstants.REVISION_WITHOUT_STUDENT_BUSES)
            school_id, *_ = SchoolChoiceSupport.save_schools(database)
            SchoolChoiceSupport.save_students(
                database, school_id, SchoolChoiceConstants.DATED_STUDENTS[:1]
            )
            (student,) = database.rows(StudentConstants.STUDENTS_TABLE)
            parents = database.rows(StudentConstants.PARENTS_TABLE)

            # Act
            database.migrate()

            # Assert
            assert database.rows(StudentConstants.STUDENTS_TABLE) == [
                {**student, "bus_id": None}
            ]
            assert database.rows(StudentConstants.PARENTS_TABLE) == parents
