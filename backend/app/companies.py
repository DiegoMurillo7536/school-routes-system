from sqlalchemy.orm import Session

from app.database import Database
from app.models import Administrator, Company
from app.schemas import CompanyRequest, CompanyResponse


class CompanyRepository:
    """The companies saved in the database."""

    def __init__(self, database: Database) -> None:
        """Keep database to open a session for each operation."""
        self.database = database

    def register(self, request: CompanyRequest) -> CompanyResponse:
        """Save the company and its administrator in one transaction."""
        company = Company(name=request.name, address=request.address)
        administrator = Administrator(
            company=company,
            name=request.administrator.name,
            role=request.administrator.role,
        )
        with Session(self.database.engine()) as session, session.begin():
            # Adding the administrator also adds its company.
            session.add(administrator)
            session.flush()
            return CompanyResponse(id=company.id, name=company.name)
