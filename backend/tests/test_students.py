from tests.api_support import ApiSupport
from tests.bus_support import BusSupport
from tests.constants import StudentConstants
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
