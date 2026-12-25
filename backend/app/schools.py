from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.constants import SchoolConstants
from app.database import Database
from app.exceptions import UnknownCompanyError
from app.models import School, SchoolCompany
from app.schemas import SchoolRequest, SchoolResponse


class SchoolRepository:
    """The schools saved in the database."""

    def __init__(self, database: Database) -> None:
        """Keep database to open a session for each operation."""
        self.database = database

    def create(self, request: SchoolRequest) -> SchoolResponse:
        """Save the school and its links to its companies in one transaction.

        Raises UnknownCompanyError if one of the companies is not registered.
        """
        school = School(name=request.name)
        try:
            with Session(self.database.engine()) as session, session.begin():
                session.add(school)
                # Fills in the id of the school, which its links need.
                session.flush()
                session.add_all(
                    SchoolCompany(school_id=school.id, company_id=company_id)
                    for company_id in request.company_ids
                )
                return SchoolResponse(id=school.id, name=school.name)
        except IntegrityError as error:
            if self.is_company_unknown(error):
                raise UnknownCompanyError from error
            raise

    @staticmethod
    def is_company_unknown(error: IntegrityError) -> bool:
        """Tell whether error comes from a link to a company that does not exist."""
        # PostgreSQL names the broken foreign key in the first line of the message.
        return SchoolConstants.COMPANY_FOREIGN_KEY in str(error.orig).split("\n")[0]
