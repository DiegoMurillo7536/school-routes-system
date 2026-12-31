from typing import Any

from sqlalchemy import Label, Row, Select, exists, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import InstrumentedAttribute, Session

from app.constants import StudentConstants
from app.database import Database
from app.exceptions import (
    CompanyChoiceRejectedError,
    StudentDocumentTakenError,
    UnknownSchoolError,
)
from app.models import Bus, Parent, School, SchoolCompany, Student
from app.schemas import (
    CompanyStudentRequest,
    CompanyStudentResponse,
    ParentRequest,
    ParentResponse,
    StudentBusResponse,
    StudentDataResponse,
    StudentDetailsResponse,
    StudentRequest,
    StudentResponse,
    StudentSchoolResponse,
)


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
        with self.database.session() as session, session.begin():
            return self.insert(session, school_id, request)

    def save_in_bus(
        self, company_id: int, request: CompanyStudentRequest
    ) -> StudentResponse:
        """Save a student with a seat in a bus of the company, in one transaction.

        A parent whose document is already saved is used again, unchanged.

        Raises CompanyChoiceRejectedError if the school does not work with the company
        or the bus is not its own, StudentDocumentTakenError if the document of the
        student already is saved, and DatabaseUnavailableError if the database cannot
        be used.
        """
        with self.database.session() as session, session.begin():
            self.check_choices(session, company_id, request)
            return self.insert(session, request.school_id, request, request.bus_id)

    def newest(self, school_id: int) -> list[StudentDetailsResponse]:
        """Return the newest students of the school with their parents, newest first.

        A school that is not registered has none. Raises
        DatabaseUnavailableError if the database cannot be used.
        """
        query = self.newest_query().where(Student.school_id == school_id)
        with self.database.session() as session:
            return [
                StudentDetailsResponse(**self.details_of(row))
                for row in session.execute(query)
            ]

    def newest_of_company(self, company_id: int) -> list[CompanyStudentResponse]:
        """Return the newest students in the buses of the company, newest first.

        A company that is not registered has none. Raises
        DatabaseUnavailableError if the database cannot be used.
        """
        query = (
            self.newest_query(School.name.label("school_name"), Bus.plate, Bus.color)
            .join(School, School.id == Student.school_id)
            .join(Bus, Bus.id == Student.bus_id)
            .where(Bus.company_id == company_id)
        )
        with self.database.session() as session:
            return [
                CompanyStudentResponse(
                    **self.details_of(row),
                    school=StudentSchoolResponse(name=row.school_name),
                    bus=StudentBusResponse(plate=row.plate, color=row.color),
                )
                for row in session.execute(query)
            ]

    @staticmethod
    def newest_query(*columns: InstrumentedAttribute | Label) -> Select:
        """Return the query of the newest students, which also selects columns."""
        # Only these columns, so the documents and the phone never leave the database.
        return (
            select(
                Student.id,
                Student.name,
                Student.course,
                Student.shift,
                Parent.name.label("parent_name"),
                *columns,
            )
            .join(Student.parent)
            .order_by(Student.created_at.desc(), Student.id.desc())
            .limit(StudentConstants.NEWEST_STUDENTS_LIMIT)
        )

    @staticmethod
    def details_of(row: Row) -> dict[str, Any]:
        """Return the fields of StudentDetailsResponse from a row of newest_query."""
        return {
            "id": row.id,
            "student": StudentDataResponse(
                name=row.name, course=row.course, shift=row.shift
            ),
            "parent": ParentResponse(name=row.parent_name),
        }

    @staticmethod
    def check_choices(
        session: Session, company_id: int, request: CompanyStudentRequest
    ) -> None:
        """Raise CompanyChoiceRejectedError if the school or the bus is not its own."""
        # SchoolRepository.replace_companies locks the same row, so the link cannot
        # change until the student is saved. The link is read in a later query to see
        # the changes that this lock waited for.
        session.execute(
            select(School.id)
            .where(School.id == request.school_id)
            .with_for_update(read=True)
        )
        is_linked = exists().where(
            SchoolCompany.school_id == request.school_id,
            SchoolCompany.company_id == company_id,
        )
        if not session.scalar(select(is_linked)):
            raise CompanyChoiceRejectedError(StudentConstants.SCHOOL_FIELD)
        is_own_bus = exists().where(
            Bus.id == request.bus_id, Bus.company_id == company_id
        )
        if not session.scalar(select(is_own_bus)):
            raise CompanyChoiceRejectedError(StudentConstants.BUS_FIELD)

    def insert(
        self,
        session: Session,
        school_id: int,
        request: StudentRequest,
        bus_id: int | None = None,
    ) -> StudentResponse:
        """Insert a student and, if it is new, its parent in the open transaction.

        Raises UnknownSchoolError if the school is not registered, and
        StudentDocumentTakenError if the document of the student already is.
        """
        student = Student(
            school_id=school_id,
            bus_id=bus_id,
            parent=self.saved_parent(session, request.parent),
            **request.student.model_dump(),
        )
        session.add(student)
        try:
            session.flush()
        except IntegrityError as error:
            if self.database.is_rule_broken(error, StudentConstants.SCHOOL_FOREIGN_KEY):
                raise UnknownSchoolError from error
            if self.database.is_rule_broken(
                error, StudentConstants.UNIQUE_DOCUMENT_INDEX
            ):
                raise StudentDocumentTakenError from error
            raise
        return StudentResponse(id=student.id)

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
