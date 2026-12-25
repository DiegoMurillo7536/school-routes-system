from sqlalchemy.orm import Session

from app.database import Database
from app.models import School, SchoolCompany
from app.schemas import SchoolRequest, SchoolResponse


class SchoolRepository:
    """The schools saved in the database."""

    def __init__(self, database: Database) -> None:
        """Keep database to open a session for each operation."""
        self.database = database

    def create(self, request: SchoolRequest) -> SchoolResponse:
        """Save the school and its links to its companies in one transaction."""
        school = School(name=request.name)
        with Session(self.database.engine()) as session, session.begin():
            session.add(school)
            # Fills in the id of the school, which its links need.
            session.flush()
            session.add_all(
                SchoolCompany(school_id=school.id, company_id=company_id)
                for company_id in request.company_ids
            )
            return SchoolResponse(id=school.id, name=school.name)
