import logging

import pytest

from tests.api_support import ApiSupport
from tests.bus_support import BusSupport
from tests.company_support import CompanySupport
from tests.constants import ApiConstants, PostgresConstants, StudentConstants
from tests.school_support import SchoolSupport
from tests.student_support import StudentSupport


class TestStudents:
    """Scenarios for saving students through the real API and database."""

    def test_64_s1_1_saving_a_student_saves_it_with_its_parent(self, database):
        """Issue 64 S1.1: a student is saved in its school with its parent."""
        # Arrange
        # Not the first school, so its id differs from those of the other rows.
        _, school_id = StudentSupport.register_schools()

        # Act
        response = ApiSupport.save_student(school_id, StudentSupport.student())

        # Assert
        assert response.status_code == 201, response.text
        parent_id = BusSupport.only_saved(
            database, StudentConstants.PARENTS_TABLE, StudentConstants.PARENT
        )
        student_id = BusSupport.only_saved(
            database,
            StudentConstants.STUDENTS_TABLE,
            {
                **StudentConstants.STUDENT,
                "school_id": school_id,
                "parent_id": parent_id,
            },
        )
        # The whole answer, so it cannot also contain the private data.
        assert response.json() == {"id": student_id}

    def test_64_s1_1_a_student_of_an_unknown_school_is_not_saved(self, database):
        """Issue 64 S1.1: a school that is not registered answers 404."""
        # Arrange
        registered = StudentSupport.register_schools()
        assert StudentConstants.UNKNOWN_SCHOOL_ID not in registered

        # Act
        response = ApiSupport.save_student(
            StudentConstants.UNKNOWN_SCHOOL_ID,
            StudentSupport.student(),
            raise_app_exceptions=False,
        )

        # Assert
        assert response.status_code == 404, response.text
        assert response.json() == StudentConstants.UNKNOWN_SCHOOL_ANSWER
        StudentSupport.assert_nothing_saved(database)

    def test_64_s2_1_a_saved_parent_is_used_again_and_not_changed(self, database):
        """Issue 64 S2.1: a sibling gets the saved parent, also in another school."""
        # Arrange
        other_school_id, school_id = StudentSupport.register_schools()
        first = ApiSupport.save_student(school_id, StudentSupport.student())
        assert first.status_code == 201, first.text
        parents = database.rows(StudentConstants.PARENTS_TABLE)
        assert len(parents) == 1, parents

        # Act
        response = ApiSupport.save_student(other_school_id, StudentSupport.sibling())

        # Assert
        assert response.status_code == 201, response.text
        # The whole row, so its dates cannot change either.
        assert database.rows(StudentConstants.PARENTS_TABLE) == parents
        students = {
            row["id"]: row for row in database.rows(StudentConstants.STUDENTS_TABLE)
        }
        sibling_id = response.json()["id"]
        assert response.json() == {"id": sibling_id}
        assert students.keys() == {first.json()["id"], sibling_id}
        CompanySupport.assert_saved(
            students[sibling_id],
            {**StudentConstants.SIBLING, "school_id": other_school_id},
        )
        assert {row["parent_id"] for row in students.values()} == {parents[0]["id"]}

    def test_64_s2_1_a_parent_that_another_request_is_saving_is_used_again(
        self, database
    ):
        """Issue 64 S2.1: two saves at once with the same parent leave only one."""
        # Arrange
        school_id, _ = StudentSupport.register_schools()

        # Act
        parent_id, response = StudentSupport.save_during_parent_insert(
            database, school_id
        )

        # Assert
        assert response.status_code == 201, response.text
        saved_id = BusSupport.only_saved(
            database, StudentConstants.PARENTS_TABLE, StudentConstants.PARENT
        )
        assert saved_id == parent_id
        BusSupport.only_saved(
            database,
            StudentConstants.STUDENTS_TABLE,
            {**StudentConstants.SIBLING, "parent_id": parent_id},
        )

    @pytest.mark.parametrize(
        ("school_index", "spaces"),
        [
            pytest.param(0, "", id="same-school"),
            pytest.param(1, "", id="other-school"),
            pytest.param(0, ApiConstants.OUTER_SPACES, id="with-outer-spaces"),
        ],
    )
    def test_64_s3_1_a_student_with_a_saved_document_is_not_saved(
        self, database, caplog, school_index, spaces
    ):
        """Issue 64 S3.1: a repeated document answers 409, in any school."""
        # Arrange
        caplog.set_level(logging.INFO)
        school_ids = StudentSupport.register_schools()
        first = ApiSupport.save_student(school_ids[0], StudentSupport.student())
        assert first.status_code == 201, first.text
        rows = StudentSupport.saved_rows(database)
        assert [len(rows[table]) for table in StudentConstants.TABLES] == [1, 1]

        # Act
        response = ApiSupport.save_student(
            school_ids[school_index],
            StudentSupport.repeated_student(spaces),
            raise_app_exceptions=False,
        )

        # Assert
        assert response.status_code == 409, response.text
        # The whole answer, so it cannot also contain the document.
        assert response.json() == StudentConstants.DOCUMENT_TAKEN_ANSWER
        # The new parent is not saved either.
        assert StudentSupport.saved_rows(database) == rows
        assert StudentConstants.STUDENT["document"] not in caplog.text

    @pytest.mark.parametrize(("field", "value"), StudentSupport.invalid_values())
    def test_64_s4_1_a_student_with_an_invalid_field_is_not_saved(
        self, database, field, value
    ):
        """Issue 64 S4.1: one invalid field answers 422 and saves nothing."""
        # Arrange
        school_id, _ = StudentSupport.register_schools()

        # Act
        response = ApiSupport.save_student(
            school_id,
            StudentSupport.student_with({field: value}),
            raise_app_exceptions=False,
        )

        # Assert
        assert response.status_code == 422, response.text
        SchoolSupport.assert_explained(response)
        StudentSupport.assert_nothing_saved(database)

    @pytest.mark.parametrize("shift", StudentConstants.SHIFTS)
    def test_64_s4_1_values_at_their_limit_are_saved_without_outer_spaces(
        self, database, shift
    ):
        """Issue 64 S4.1: outer spaces do not count for the limits, in any shift."""
        # Arrange
        school_id, _ = StudentSupport.register_schools()
        spaces = ApiConstants.OUTER_SPACES
        longest = {
            field: "x" * limit for field, limit in StudentConstants.FIELD_LIMITS.items()
        }
        padded = {field: f"{spaces}{value}{spaces}" for field, value in longest.items()}
        expected = StudentSupport.student_with({**longest, "student.shift": shift})

        # Act
        response = ApiSupport.save_student(
            school_id,
            StudentSupport.student_with({**padded, "student.shift": shift}),
            raise_app_exceptions=False,
        )

        # Assert
        assert response.status_code == 201, response.text
        BusSupport.only_saved(
            database, StudentConstants.STUDENTS_TABLE, expected["student"]
        )
        BusSupport.only_saved(
            database, StudentConstants.PARENTS_TABLE, expected["parent"]
        )

    def test_64_s7_1_saving_answers_503_when_the_database_is_unavailable(
        self, database, caplog
    ):
        """Issue 64 S7.1: without a database, saving answers 503 and saves nothing."""
        # Arrange
        school_id, _ = StudentSupport.register_schools()
        caplog.set_level(logging.INFO)

        # Act
        with database.unavailable():
            response = ApiSupport.save_student(
                school_id, StudentSupport.student(), raise_app_exceptions=False
            )

        # Assert
        StudentSupport.assert_unavailable(response, caplog.text)
        StudentSupport.assert_nothing_saved(database)

    @pytest.mark.parametrize("table", StudentConstants.TABLES)
    def test_64_s7_1_saving_answers_503_when_an_insert_fails(
        self, database, caplog, table
    ):
        """Issue 64 S7.1: a failed insert answers 503, logs its cause, saves nothing."""
        # Arrange
        school_id, _ = StudentSupport.register_schools()
        database.fail_inserts(table)
        caplog.set_level(logging.INFO)

        # Act
        response = ApiSupport.save_student(
            school_id, StudentSupport.student(), raise_app_exceptions=False
        )

        # Assert: the captured text includes the traceback of the cause.
        StudentSupport.assert_unavailable(response, caplog.text)
        assert PostgresConstants.DISK_FULL_MESSAGE in caplog.text
        StudentSupport.assert_nothing_saved(database)
