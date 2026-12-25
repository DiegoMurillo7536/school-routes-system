from sqlalchemy.exc import IntegrityError

from app.constants import SchoolConstants
from app.database import Database
from app.exceptions import SchoolNameTakenError, UnknownCompanyError
from app.models import School, SchoolCompany
from app.schemas import SchoolRequest, SchoolResponse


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
                session.add_all(
                    SchoolCompany(school_id=school.id, company_id=company_id)
                    for company_id in request.company_ids
                )
                return SchoolResponse(id=school.id, name=school.name)
        except IntegrityError as error:
            if self.database.is_rule_broken(error, SchoolConstants.UNIQUE_NAME_INDEX):
                raise SchoolNameTakenError from error
            if self.database.is_rule_broken(error, SchoolConstants.COMPANY_FOREIGN_KEY):
                raise UnknownCompanyError from error
            raise
