from collections import defaultdict
from collections.abc import Iterable

from sqlalchemy import delete, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.constants import SchoolConstants
from app.database import Database
from app.exceptions import SchoolNameTakenError, UnknownCompanyError, UnknownSchoolError
from app.models import Company, School, SchoolCompany, Student
from app.schemas import (
    SchoolCompaniesRequest,
    SchoolCompanyResponse,
    SchoolDetailsResponse,
    SchoolRequest,
    SchoolResponse,
)


class SchoolRepository:
    """The schools saved in the database."""

    def __init__(self, database: Database) -> None:
        """Keep database to open a session for each operation."""
        self.database = database

    def create(self, request: SchoolRequest) -> SchoolResponse:
        """Save the school and its links to its companies in one transaction.

        Raises SchoolNameTakenError if another school has the same name,
        UnknownCompanyError if one of the companies is not registered, and
        DatabaseUnavailableError if the database cannot be used.
        """
        school = School(name=request.name)
        try:
            with self.database.session() as session, session.begin():
                session.add(school)
                # Fills in the id of the school, which its links need.
                session.flush()
                self.add_links(session, school.id, request.company_ids)
                return SchoolResponse(id=school.id, name=school.name)
        except IntegrityError as error:
            if self.database.is_rule_broken(error, SchoolConstants.UNIQUE_NAME_INDEX):
                raise SchoolNameTakenError from error
            if self.database.is_rule_broken(error, SchoolConstants.COMPANY_FOREIGN_KEY):
                raise UnknownCompanyError from error
            raise

    def newest(self) -> list[SchoolDetailsResponse]:
        """Return the newest schools with their companies, newest first.

        Raises DatabaseUnavailableError if the database cannot be used.
        """
        # Counted apart, as joining students and companies would multiply the rows.
        student_count = (
            select(func.count(Student.id))
            .where(Student.school_id == School.id)
            .scalar_subquery()
        )
        query = (
            select(
                School.id,
                School.name,
                School.created_at,
                student_count.label("student_count"),
            )
            .order_by(School.created_at.desc(), School.id.desc())
            .limit(SchoolConstants.NEWEST_SCHOOLS_LIMIT)
        )
        with self.database.session() as session:
            schools = session.execute(query).all()
            companies = self.companies_by_school(
                session, [school.id for school in schools]
            )
            return [
                SchoolDetailsResponse(
                    id=school.id,
                    name=school.name,
                    created_at=school.created_at,
                    companies=companies[school.id],
                    student_count=school.student_count,
                )
                for school in schools
            ]

    def newest_of_company(self, company_id: int) -> list[SchoolResponse]:
        """Return the newest schools that work with the company, newest first.

        A company that is not registered has none. Raises
        DatabaseUnavailableError if the database cannot be used.
        """
        query = (
            select(School.id, School.name)
            .join(SchoolCompany, SchoolCompany.school_id == School.id)
            .where(SchoolCompany.company_id == company_id)
            .order_by(School.created_at.desc(), School.id.desc())
            .limit(SchoolConstants.NEWEST_SCHOOLS_LIMIT)
        )
        with self.database.session() as session:
            return [
                SchoolResponse(id=school.id, name=school.name)
                for school in session.execute(query)
            ]

    def replace_companies(
        self, school_id: int, request: SchoolCompaniesRequest
    ) -> list[SchoolCompanyResponse]:
        """Leave the school with only the companies of request, in one transaction.

        Returns the companies in the order of request. Raises UnknownSchoolError if
        the school is not registered, UnknownCompanyError if one of the companies is
        not, and DatabaseUnavailableError if the database cannot be used.
        """
        try:
            with self.database.session() as session, session.begin():
                # Another change of the same school waits here for this one to end.
                locked_id = session.scalar(
                    select(School.id).where(School.id == school_id).with_for_update()
                )
                if locked_id is None:
                    raise UnknownSchoolError
                session.execute(
                    delete(SchoolCompany).where(SchoolCompany.school_id == school_id)
                )
                self.add_links(session, school_id, request.company_ids)
                session.flush()
                return self.companies_by_school(session, [school_id])[school_id]
        except IntegrityError as error:
            if self.database.is_rule_broken(error, SchoolConstants.COMPANY_FOREIGN_KEY):
                raise UnknownCompanyError from error
            raise

    @staticmethod
    def add_links(session: Session, school_id: int, company_ids: Iterable[int]) -> None:
        """Add to session a link from the school to each company, in the order given."""
        session.add_all(
            SchoolCompany(school_id=school_id, company_id=company_id)
            for company_id in company_ids
        )

    @staticmethod
    def companies_by_school(
        session: Session, school_ids: list[int]
    ) -> defaultdict[int, list[SchoolCompanyResponse]]:
        """Return the companies of each school, in the order they were linked."""
        query = (
            select(SchoolCompany.school_id, Company.id, Company.name, Company.address)
            .join(Company, Company.id == SchoolCompany.company_id)
            .where(SchoolCompany.school_id.in_(school_ids))
            .order_by(SchoolCompany.id)
        )
        companies = defaultdict(list)
        for row in session.execute(query):
            companies[row.school_id].append(
                SchoolCompanyResponse(id=row.id, name=row.name, address=row.address)
            )
        return companies
