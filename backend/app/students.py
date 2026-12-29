from sqlalchemy.exc import IntegrityError

from app.constants import StudentConstants
from app.database import Database
from app.exceptions import UnknownSchoolError
from app.models import Parent, Student
from app.schemas import StudentRequest, StudentResponse


class StudentRepository:
    """The students saved in the database."""

    def __init__(self, database: Database) -> None:
        """Keep database to open a session for each operation."""
        self.database = database

    def save(self, school_id: int, request: StudentRequest) -> StudentResponse:
        """Save a student of the school and its parent in one transaction.

        Raises UnknownSchoolError if the school is not registered, and
        DatabaseUnavailableError if the database cannot be used.
        """
        student = Student(
            school_id=school_id,
            parent=Parent(**request.parent.model_dump()),
            **request.student.model_dump(),
        )
        try:
            with self.database.session() as session, session.begin():
                # Adding the student also adds its parent.
                session.add(student)
                session.flush()
                return StudentResponse(id=student.id)
        except IntegrityError as error:
            if self.database.is_rule_broken(error, StudentConstants.SCHOOL_FOREIGN_KEY):
                raise UnknownSchoolError from error
            raise
