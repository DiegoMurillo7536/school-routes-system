import pytest

from tests.api_support import ApiSupport
from tests.company_support import CompanySupport
from tests.constants import CompanyConstants, SchoolConstants
from tests.school_support import SchoolSupport


class TestSchools:
    """Scenarios for saving schools through the real API and database."""

    def test_52_s2_1_saving_a_school_saves_it_with_its_chosen_companies(self, database):
        """Issue 52 S2.1: a school is saved with only the companies chosen for it."""
        # Arrange
        first, _, third = SchoolSupport.register_companies()

        # Act
        response = ApiSupport.create_school(
            {"name": SchoolConstants.NAME, "company_ids": [first, third]}
        )

        # Assert
        assert response.status_code == 201, response.text
        schools = database.rows(SchoolConstants.SCHOOLS_TABLE)
        assert len(schools) == 1, schools
        CompanySupport.assert_saved(schools[0], {"name": SchoolConstants.NAME})
        school_id = schools[0]["id"]
        assert response.json() == {"id": school_id, "name": SchoolConstants.NAME}
        assert SchoolSupport.saved_links(database) == [
            (school_id, first),
            (school_id, third),
        ]

    @pytest.mark.parametrize("company_ids", SchoolSupport.invalid_company_ids())
    def test_52_s5_1_a_school_with_invalid_companies_is_not_saved(
        self, database, company_ids
    ):
        """Issue 52 S5.1: invalid companies answer 422 and save nothing."""
        # Arrange
        registered = SchoolSupport.register_companies()
        assert SchoolConstants.REGISTERED_COMPANY_ID in registered
        assert SchoolConstants.UNKNOWN_COMPANY_ID not in registered

        # Act
        response = ApiSupport.create_school(
            {"name": SchoolConstants.NAME, "company_ids": company_ids},
            raise_app_exceptions=False,
        )

        # Assert
        SchoolSupport.assert_rejected(response, database)

    @pytest.mark.parametrize("name", SchoolSupport.invalid_names())
    def test_52_s6_1_a_school_with_an_invalid_name_is_not_saved(self, database, name):
        """Issue 52 S6.1: a blank or too long name answers 422 and saves nothing."""
        # Arrange
        company_id, *_ = SchoolSupport.register_companies()

        # Act
        response = ApiSupport.create_school(
            {"name": name, "company_ids": [company_id]}, raise_app_exceptions=False
        )

        # Assert
        SchoolSupport.assert_rejected(response, database)

    def test_52_s6_1_the_longest_name_is_saved_without_its_outer_spaces(self, database):
        """Issue 52 S6.1: outer spaces are removed and do not count for the limit."""
        # Arrange
        company_id, *_ = SchoolSupport.register_companies()
        longest = "x" * SchoolConstants.NAME_LIMIT
        spaces = SchoolConstants.OUTER_SPACES

        # Act
        response = ApiSupport.create_school(
            {"name": f"{spaces}{longest}{spaces}", "company_ids": [company_id]}
        )

        # Assert
        assert response.status_code == 201, response.text
        saved = [row["name"] for row in database.rows(SchoolConstants.SCHOOLS_TABLE)]
        assert saved == [longest]

    def test_52_s7_1_a_school_with_a_saved_name_is_not_saved(self, database):
        """Issue 52 S7.1: repeating a saved name answers 409 and saves nothing new."""
        # Arrange
        first, second, _ = SchoolSupport.register_companies()
        saved = ApiSupport.create_school(
            {"name": SchoolConstants.NAME, "company_ids": [first]}
        )
        assert saved.status_code == 201, saved.text
        schools = database.rows(SchoolConstants.SCHOOLS_TABLE)
        links = database.rows(SchoolConstants.SCHOOL_COMPANY_TABLE)
        assert (len(schools), len(links)) == (1, 1)

        # Act
        response = ApiSupport.create_school(
            {"name": SchoolConstants.REPEATED_NAME, "company_ids": [second]},
            raise_app_exceptions=False,
        )

        # Assert
        assert response.status_code == 409, response.text
        SchoolSupport.assert_explained(response)
        assert database.rows(SchoolConstants.SCHOOLS_TABLE) == schools
        assert database.rows(SchoolConstants.SCHOOL_COMPANY_TABLE) == links

    def test_52_s8_1_saving_answers_503_when_the_database_is_unavailable(
        self, database
    ):
        """Issue 52 S8.1: saving answers 503 without any database details."""
        # Arrange
        company_id, *_ = SchoolSupport.register_companies()

        # Act
        with database.unavailable():
            response = ApiSupport.create_school(
                {"name": SchoolConstants.NAME, "company_ids": [company_id]},
                raise_app_exceptions=False,
            )

        # Assert
        assert response.status_code == 503, response.text
        assert response.json() == CompanyConstants.UNAVAILABLE_ANSWER
        assert database.rows(SchoolConstants.SCHOOLS_TABLE) == []
