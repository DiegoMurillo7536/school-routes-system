import logging

import pytest

from tests.api_support import ApiSupport
from tests.company_support import CompanySupport
from tests.constants import (
    SchoolChoiceConstants,
    SchoolConstants,
    StudentConstants,
)
from tests.school_choice_support import SchoolChoiceSupport
from tests.school_support import SchoolSupport
from tests.student_support import StudentSupport


class TestSchoolChoice:
    """Scenarios for choosing a saved school and changing its companies."""

    def test_68_s1_lists_the_newest_5_schools_with_their_companies_and_student_count(
        self, database
    ):
        """Issue 68 S1: the 5 newest schools are listed, newest first, with details."""
        # Arrange
        first, second, third = SchoolSupport.register_companies()
        school_ids = SchoolChoiceSupport.save_schools(database)
        busy, *others = school_ids
        # Not in the order of their ids, to notice a list sorted by company.
        SchoolChoiceSupport.link(database, busy, [third, first])
        for school_id in others:
            SchoolChoiceSupport.link(database, school_id, [second])
        # As many as companies, to notice a count that multiplies them.
        SchoolChoiceSupport.save_students(
            database, busy, SchoolChoiceConstants.DATED_STUDENTS[:2]
        )
        busy_companies = [
            SchoolChoiceSupport.listed_company(2, third),
            SchoolChoiceSupport.listed_company(0, first),
        ]
        other_companies = [SchoolChoiceSupport.listed_company(1, second)]

        # Act
        response = ApiSupport.list_schools(raise_app_exceptions=False)

        # Assert
        assert response.status_code == 200, response.text
        assert CompanySupport.with_parsed_dates(response.json()) == [
            SchoolChoiceSupport.listed_school(
                position,
                school_ids[position],
                busy_companies if school_ids[position] == busy else other_companies,
                2 if school_ids[position] == busy else 0,
            )
            for position in SchoolChoiceConstants.NEWEST_POSITIONS
        ]

    @pytest.mark.usefixtures("database")
    def test_68_s4_lists_no_schools_when_there_are_none(self):
        """Issue 68 S4: without schools, the answer is an empty list."""
        # Act
        response = ApiSupport.list_schools(raise_app_exceptions=False)

        # Assert
        assert response.status_code == 200, response.text
        assert response.json() == []

    def test_68_s3_lists_the_newest_5_students_without_private_data(
        self, database, caplog
    ):
        """Issue 68 S3: only the school's 5 newest students, without private data."""
        # Arrange
        school_id, other_school_id = StudentSupport.register_schools()
        student_ids = SchoolChoiceSupport.save_students(
            database, school_id, SchoolChoiceConstants.DATED_STUDENTS
        )
        SchoolChoiceSupport.save_students(
            database, other_school_id, [SchoolChoiceConstants.OTHER_SCHOOL_STUDENT]
        )
        caplog.set_level(logging.INFO)

        # Act
        response = ApiSupport.list_students(school_id, raise_app_exceptions=False)

        # Assert: the whole answer, so it cannot also contain documents or phones.
        assert response.status_code == 200, response.text
        assert response.json() == [
            SchoolChoiceSupport.listed_student(position, student_ids[position])
            for position in SchoolChoiceConstants.NEWEST_POSITIONS
        ]
        # The request is logged, so the data is missing because it is hidden.
        path = StudentConstants.STUDENTS_PATH.format(school_id=school_id)
        assert f"Response GET {path}" in caplog.text
        SchoolChoiceSupport.assert_not_logged(caplog.text)

    @pytest.mark.parametrize("registered", [True, False])
    def test_68_s3_lists_no_students_for_a_school_without_them(
        self, database, registered
    ):
        """Issue 68 S3: a school without students, or not registered, has none."""
        # Arrange
        empty_school_id, other_school_id = StudentSupport.register_schools()
        SchoolChoiceSupport.save_students(
            database, other_school_id, [SchoolChoiceConstants.OTHER_SCHOOL_STUDENT]
        )
        school_id = (
            empty_school_id if registered else StudentConstants.UNKNOWN_SCHOOL_ID
        )

        # Act
        response = ApiSupport.list_students(school_id, raise_app_exceptions=False)

        # Assert
        assert response.status_code == 200, response.text
        assert response.json() == []

    @pytest.mark.parametrize(
        ("ask", "arguments"),
        [
            pytest.param(ApiSupport.list_schools, (), id="schools"),
            pytest.param(ApiSupport.list_students, (1,), id="students"),
        ],
    )
    def test_68_s5_lists_answer_503_when_the_database_is_unavailable(
        self, database, ask, arguments
    ):
        """Issue 68 S5: without a database, both lists answer the shared 503."""
        # Act
        with database.unavailable():
            response = ask(*arguments, raise_app_exceptions=False)

        # Assert
        SchoolChoiceSupport.assert_unavailable(response)

    def test_69_s6_replaces_the_companies_of_a_school(self, database):
        """Issue 69 S6: a school keeps, loses and gains companies, and no other does."""
        # Arrange
        first, second, third = SchoolSupport.register_companies()
        name, other_name = StudentConstants.SCHOOL_NAMES
        school_id = SchoolChoiceSupport.create_school(name, [first, second])
        other_school_id = SchoolChoiceSupport.create_school(other_name, [first, second])

        # Act
        response = ApiSupport.replace_companies(
            school_id, [third, second], raise_app_exceptions=False
        )

        # Assert
        assert response.status_code == 200, response.text
        assert response.json() == [
            SchoolChoiceSupport.listed_company(2, third),
            SchoolChoiceSupport.listed_company(1, second),
        ]
        assert SchoolSupport.saved_links(database) == [
            (school_id, second),
            (school_id, third),
            (other_school_id, first),
            (other_school_id, second),
        ]

    def test_69_s6_rejects_an_unknown_school(self, database):
        """Issue 69 S6: a school that is not registered answers 404, saving nothing."""
        # Arrange
        first, *_ = SchoolSupport.register_companies()

        # Act
        response = ApiSupport.replace_companies(
            StudentConstants.UNKNOWN_SCHOOL_ID, [first], raise_app_exceptions=False
        )

        # Assert
        assert response.status_code == 404, response.text
        assert response.json() == StudentConstants.UNKNOWN_SCHOOL_ANSWER
        assert SchoolSupport.saved_links(database) == []

    @pytest.mark.parametrize("company_ids", SchoolSupport.invalid_company_ids())
    def test_69_s8_rejects_invalid_companies_and_keeps_the_previous_ones(
        self, database, company_ids
    ):
        """Issue 69 S8: invalid companies answer 422 and change no link."""
        # Arrange
        first, second, third = SchoolSupport.register_companies()
        assert first == SchoolConstants.REGISTERED_COMPANY_ID
        # Without the first one, so a change made by halves is noticed.
        school_id = SchoolChoiceSupport.create_school(
            SchoolConstants.NAME, [second, third]
        )
        links = database.rows(SchoolConstants.SCHOOL_COMPANY_TABLE)

        # Act
        response = ApiSupport.replace_companies(
            school_id, company_ids, raise_app_exceptions=False
        )

        # Assert
        assert response.status_code == 422, response.text
        SchoolSupport.assert_explained(response)
        assert database.rows(SchoolConstants.SCHOOL_COMPANY_TABLE) == links

    def test_69_s9_answers_503_and_keeps_the_previous_companies(self, database):
        """Issue 69 S9: without a database, the change answers 503 and is not made."""
        # Arrange
        first, second, third = SchoolSupport.register_companies()
        school_id = SchoolChoiceSupport.create_school(
            SchoolConstants.NAME, [second, third]
        )
        links = database.rows(SchoolConstants.SCHOOL_COMPANY_TABLE)

        # Act
        with database.unavailable():
            response = ApiSupport.replace_companies(
                school_id, [first, third], raise_app_exceptions=False
            )

        # Assert
        SchoolChoiceSupport.assert_unavailable(response)
        assert database.rows(SchoolConstants.SCHOOL_COMPANY_TABLE) == links

    def test_69_s9_answers_503_and_keeps_the_previous_companies_when_an_insert_fails(
        self, database
    ):
        """Issue 69 S9: a failed insert also undoes the links already removed."""
        # Arrange
        first, second, third = SchoolSupport.register_companies()
        school_id = SchoolChoiceSupport.create_school(
            SchoolConstants.NAME, [second, third]
        )
        links = database.rows(SchoolConstants.SCHOOL_COMPANY_TABLE)
        database.fail_inserts(SchoolConstants.SCHOOL_COMPANY_TABLE)

        # Act
        response = ApiSupport.replace_companies(
            school_id, [first, third], raise_app_exceptions=False
        )

        # Assert
        SchoolChoiceSupport.assert_unavailable(response)
        assert database.rows(SchoolConstants.SCHOOL_COMPANY_TABLE) == links
