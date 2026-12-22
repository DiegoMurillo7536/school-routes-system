from sqlalchemy.exc import IntegrityError, OperationalError
from sqlalchemy.orm import Session

from app.constants import CompanyConstants
from app.database import Database
from app.exceptions import CompanyNameTakenError, DatabaseUnavailableError
from app.models import Administrator, Company
from app.schemas import CompanyRequest, CompanyResponse


class CompanyRepository:
    """The companies saved in the database."""

    def __init__(self, database: Database) -> None:
        """Keep database to open a session for each operation."""
        self.database = database

    def register(self, request: CompanyRequest) -> CompanyResponse:
        """Save the company and its administrator in one transaction.

        Raises CompanyNameTakenError if another company has the same name, and
        DatabaseUnavailableError if the database cannot be used.
        """
        company = Company(name=request.name, address=request.address)
        administrator = Administrator(
            company=company,
            name=request.administrator.name,
            role=request.administrator.role,
        )
        try:
            with Session(self.database.engine()) as session, session.begin():
                # Adding the administrator also adds its company.
                session.add(administrator)
                session.flush()
                return CompanyResponse(id=company.id, name=company.name)
        except IntegrityError as error:
            if self.is_name_taken(error):
                raise CompanyNameTakenError from error
            raise
        except OperationalError as error:
            raise DatabaseUnavailableError from error

    @staticmethod
    def is_name_taken(error: IntegrityError) -> bool:
        """Tell whether error comes from the rule that keeps names unique."""
        # PostgreSQL names the broken index in the first line of the message. The
        # later lines are skipped because they repeat values sent by the user.
        return CompanyConstants.UNIQUE_NAME_INDEX in str(error.orig).split("\n")[0]
