from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.constants import StudentConstants
from app.database import Database
from app.exceptions import StudentDocumentTakenError, UnknownSchoolError
from app.models import Parent, Student
from app.schemas import ParentRequest, StudentRequest, StudentResponse


class StudentRepository:
    """The students saved in the database."""

    def __init__(self, database: Database) -> None:
        """Keep database to open a session for each operation."""
        self.database = database

    def save(self, school_id: int, request: StudentRequest) -> StudentResponse:
        """Save a student of the school and its parent in one transaction.

        A parent whose document is already saved is used again, unchanged.

        Raises UnknownSchoolError if the school is not registered,
        StudentDocumentTakenError if the document of the student already is, and
        DatabaseUnavailableError if the database cannot be used.
        """
        try:
            with self.database.session() as session, session.begin():
                student = Student(
                    school_id=school_id,
                    parent=self.saved_parent(session, request.parent),
                    **request.student.model_dump(),
                )
                session.add(student)
                session.flush()
                return StudentResponse(id=student.id)
        except IntegrityError as error:
            if self.database.is_rule_broken(error, StudentConstants.SCHOOL_FOREIGN_KEY):
                raise UnknownSchoolError from error
            if self.database.is_rule_broken(
                error, StudentConstants.UNIQUE_DOCUMENT_INDEX
            ):
                raise StudentDocumentTakenError from error
            raise

    @staticmethod
    def saved_parent(session: Session, request: ParentRequest) -> Parent:
        """Return the parent with the document of request, saving it if there is none."""
        # If another transaction is saving the same document, this waits for it.
        session.execute(
            insert(Parent)
            .values(**request.model_dump())
            .on_conflict_do_nothing(index_elements=[Parent.document])
        )
        return session.scalars(
            select(Parent).where(Parent.document == request.document)
        ).one()
