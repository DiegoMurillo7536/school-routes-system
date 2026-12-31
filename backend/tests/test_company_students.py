import logging

import pytest

from tests.api_support import ApiSupport
from tests.bus_support import BusSupport
from tests.company_student_support import CompanyStudentSupport
from tests.company_support import CompanySupport
from tests.constants import (
    CompanyStudentConstants,
    PostgresConstants,
    SchoolChoiceConstants,
    SchoolConstants,
    StudentConstants,
)
from tests.school_choice_support import SchoolChoiceSupport
from tests.school_support import SchoolSupport
from tests.student_support import StudentSupport


class TestCompanyStudents:
    """Scenarios for the students that a company registers in its buses."""

    def test_71_s1_saves_a_student_with_its_school_and_its_bus(self, database, caplog):
        """Issue 71 S1: the student is saved with its parent, school and bus."""
        # Arrange
        saved = CompanyStudentSupport.save_company()
        student = StudentSupport.student()
        caplog.set_level(logging.INFO)

        # Act
        response = ApiSupport.save_company_student(
            saved.company_id, saved.body(student), raise_app_exceptions=False
        )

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
                "school_id": saved.school_id,
                "bus_id": saved.bus_id,
                "parent_id": parent_id,
            },
        )
        # The whole answer, so it cannot also contain the private data.
        assert response.json() == {"id": student_id}
        # The request is logged, so the data is missing because it is hidden.
        path = CompanyStudentConstants.STUDENTS_PATH.format(company_id=saved.company_id)
        assert f"Request POST {path}" in caplog.text
        CompanyStudentSupport.assert_private(caplog.text, student)

    def test_71_s1_uses_a_saved_parent_again_without_changing_it(self, database):
        """Issue 71 S1: a sibling gets the parent that a school saved, unchanged."""
        # Arrange
        saved = CompanyStudentSupport.save_company()
        first = ApiSupport.save_student(saved.school_id, StudentSupport.student())
        assert first.status_code == 201, first.text
        parents = database.rows(StudentConstants.PARENTS_TABLE)

        # Act
        response = ApiSupport.save_company_student(
            saved.company_id,
            saved.body(StudentSupport.sibling()),
            raise_app_exceptions=False,
        )

        # Assert
        assert response.status_code == 201, response.text
        assert database.rows(StudentConstants.PARENTS_TABLE) == parents
        students = {
            row["id"]: row for row in database.rows(StudentConstants.STUDENTS_TABLE)
        }
        CompanySupport.assert_saved(
            students[response.json()["id"]],
            {
                **StudentConstants.SIBLING,
                "parent_id": parents[0]["id"],
                "bus_id": saved.bus_id,
            },
        )
        # The one that the school registered has no bus.
        assert students[first.json()["id"]]["bus_id"] is None

    def test_71_s2_lists_the_newest_5_students_in_the_buses_of_the_company(
        self, database, caplog
    ):
        """Issue 71 S2: only students with a seat, newest first, without private data."""
        # Arrange
        saved = CompanyStudentSupport.save_company()
        green_bus = BusSupport.other_bus_with({})
        green_bus_id = BusSupport.save(saved.company_id, green_bus)["id"]
        buses = [(saved.bus_id, BusSupport.bus()), (green_bus_id, green_bus)]
        schools = list(
            zip(
                (saved.school_id, saved.unlinked_school_id),
                StudentConstants.SCHOOL_NAMES,
                strict=True,
            )
        )
        expected = []
        for position, student in enumerate(SchoolChoiceConstants.DATED_STUDENTS):
            # The buses alternate and the schools do not, so they are not confused.
            bus_id, bus = buses[position % 2]
            school_id, school_name = schools[position // 3]
            student_id = CompanyStudentSupport.seat(
                database, school_id, bus_id, student
            )
            expected.append(
                CompanyStudentSupport.listed_student(
                    position, student_id, school_name, bus
                )
            )
        CompanyStudentSupport.seat(
            database,
            saved.school_id,
            saved.other_bus_id,
            SchoolChoiceConstants.OTHER_SCHOOL_STUDENT,
        )
        SchoolChoiceSupport.save_students(
            database,
            saved.school_id,
            [CompanyStudentSupport.dated_unseated_student()],
        )
        caplog.set_level(logging.INFO)

        # Act
        response = ApiSupport.list_company_students(
            saved.company_id, raise_app_exceptions=False
        )

        # Assert: the whole answer, so it cannot also contain documents or phones.
        assert response.status_code == 200, response.text
        assert response.json() == [
            expected[position] for position in SchoolChoiceConstants.NEWEST_POSITIONS
        ]
        path = CompanyStudentConstants.STUDENTS_PATH.format(company_id=saved.company_id)
        assert f"Response GET {path}" in caplog.text
        CompanyStudentSupport.assert_private(
            caplog.text, *CompanyStudentSupport.all_dated_students()
        )

    def test_71_s2_lists_no_students_for_an_unknown_company(self, database):
        """Issue 71 S2: a company that is not registered has no students."""
        # Arrange: a student without a bus, who is of no company.
        saved = CompanyStudentSupport.save_company()
        SchoolChoiceSupport.save_students(
            database,
            saved.school_id,
            [CompanyStudentSupport.dated_unseated_student()],
        )

        # Act
        response = ApiSupport.list_company_students(
            saved.unknown_id, raise_app_exceptions=False
        )

        # Assert
        assert response.status_code == 200, response.text
        assert response.json() == []

    def test_71_s3_lists_the_newest_5_schools_of_the_company(self, database):
        """Issue 71 S3: only the schools that work with the company, newest first."""
        # Arrange
        other_company_id, company_id, _ = SchoolSupport.register_companies()
        school_ids = SchoolChoiceSupport.save_schools(database)
        for school_id in school_ids:
            # Also with another company, to notice a list that repeats them.
            SchoolChoiceSupport.link(
                database, school_id, [other_company_id, company_id]
            )
        other_school_id = database.insert(
            SchoolConstants.SCHOOLS_TABLE, CompanyStudentConstants.OTHER_COMPANY_SCHOOL
        )
        SchoolChoiceSupport.link(database, other_school_id, [other_company_id])

        # Act
        response = ApiSupport.list_company_schools(
            company_id, raise_app_exceptions=False
        )

        # Assert
        assert response.status_code == 200, response.text
        assert response.json() == [
            {
                "id": school_ids[position],
                "name": SchoolChoiceConstants.DATED_SCHOOLS[position]["name"],
            }
            for position in SchoolChoiceConstants.NEWEST_POSITIONS
        ]

    @pytest.mark.usefixtures("database")
    def test_71_s5_lists_no_schools_when_none_works_with_the_company(self):
        """Issue 71 S5: a company without schools gets an empty list."""
        # Arrange
        company_id, other_company_id, _ = SchoolSupport.register_companies()
        SchoolChoiceSupport.create_school(SchoolConstants.NAME, [other_company_id])

        # Act
        response = ApiSupport.list_company_schools(
            company_id, raise_app_exceptions=False
        )

        # Assert
        assert response.status_code == 200, response.text
        assert response.json() == []

    @pytest.mark.parametrize(
        ("company", "school", "bus", "answer"), CompanyStudentSupport.rejected_choices()
    )
    def test_71_s6_rejects_a_school_or_a_bus_that_is_not_of_the_company(
        self, database, caplog, company, school, bus, answer
    ):
        """Issue 71 S6: it answers 409 with the field, and saves nothing."""
        # Arrange
        saved = CompanyStudentSupport.save_company()
        student = StudentSupport.student()
        body = {
            **student,
            "school_id": getattr(saved, school),
            "bus_id": getattr(saved, bus),
        }
        caplog.set_level(logging.INFO)

        # Act
        response = ApiSupport.save_company_student(
            getattr(saved, company), body, raise_app_exceptions=False
        )

        # Assert
        assert response.status_code == 409, response.text
        assert response.json() == answer
        StudentSupport.assert_nothing_saved(database)
        CompanyStudentSupport.assert_private(caplog.text, student)

    @pytest.mark.parametrize(("field", "sent"), CompanyStudentSupport.invalid_ids())
    def test_71_s4_rejects_a_missing_or_invalid_school_or_bus(
        self, database, caplog, field, sent
    ):
        """Issue 71 S4: without a valid school and bus it answers 422, saving nothing."""
        # Arrange
        saved = CompanyStudentSupport.save_company()
        student = StudentSupport.student()
        body = saved.body(student)
        del body[field]
        caplog.set_level(logging.INFO)

        # Act
        response = ApiSupport.save_company_student(
            saved.company_id, {**body, **sent}, raise_app_exceptions=False
        )

        # Assert
        assert response.status_code == 422, response.text
        SchoolSupport.assert_explained(response)
        StudentSupport.assert_nothing_saved(database)
        CompanyStudentSupport.assert_private(caplog.text, student)

    def test_71_s7_rejects_a_repeated_document(self, database, caplog):
        """Issue 71 S7: a document that a school saved answers 409, saving nothing."""
        # Arrange
        saved = CompanyStudentSupport.save_company()
        first = ApiSupport.save_student(saved.school_id, StudentSupport.student())
        assert first.status_code == 201, first.text
        rows = StudentSupport.saved_rows(database)
        repeated = StudentSupport.repeated_student()
        caplog.set_level(logging.INFO)

        # Act
        response = ApiSupport.save_company_student(
            saved.company_id, saved.body(repeated), raise_app_exceptions=False
        )

        # Assert
        assert response.status_code == 409, response.text
        assert response.json() == StudentConstants.DOCUMENT_TAKEN_ANSWER
        # The new parent is not saved either.
        assert StudentSupport.saved_rows(database) == rows
        CompanyStudentSupport.assert_private(caplog.text, repeated)

    @pytest.mark.parametrize(
        ("ask", "arguments"),
        [
            pytest.param(
                ApiSupport.save_company_student,
                ({"school_id": 1, "bus_id": 1, **StudentSupport.student()},),
                id="save",
            ),
            pytest.param(ApiSupport.list_company_students, (), id="students"),
            pytest.param(ApiSupport.list_company_schools, (), id="schools"),
        ],
    )
    def test_71_s8_answers_503_when_the_database_is_unavailable(
        self, database, caplog, ask, arguments
    ):
        """Issue 71 S8: without a database all answer 503, and nothing is saved."""
        # Arrange
        company_id, *_ = SchoolSupport.register_companies()
        caplog.set_level(logging.INFO)

        # Act
        with database.unavailable():
            response = ask(company_id, *arguments, raise_app_exceptions=False)

        # Assert
        StudentSupport.assert_unavailable(response, caplog.text)
        StudentSupport.assert_nothing_saved(database)

    def test_71_s8_saves_nothing_when_the_insert_of_the_student_fails(
        self, database, caplog
    ):
        """Issue 71 S8: a failed insert answers 503 and undoes the parent too."""
        # Arrange
        saved = CompanyStudentSupport.save_company()
        database.fail_inserts(StudentConstants.STUDENTS_TABLE)
        caplog.set_level(logging.INFO)

        # Act
        response = ApiSupport.save_company_student(
            saved.company_id,
            saved.body(StudentSupport.student()),
            raise_app_exceptions=False,
        )

        # Assert: the captured text includes the traceback of the cause.
        StudentSupport.assert_unavailable(response, caplog.text)
        assert PostgresConstants.DISK_FULL_MESSAGE in caplog.text
        StudentSupport.assert_nothing_saved(database)
