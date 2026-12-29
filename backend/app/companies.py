from sqlalchemy import exists, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import contains_eager

from app.buses import BusRepository
from app.constants import CompanyConstants, FakeBusConstants
from app.database import Database
from app.exceptions import CompanyNameTakenError, DatabaseUnavailableError
from app.fake_bus import FakeBus
from app.models import Administrator, Bus, Company
from app.schemas import (
    AdministratorResponse,
    CompanyDetailsResponse,
    CompanyRequest,
    CompanyResponse,
)


class CompanyRepository:
    """The companies saved in the database."""

    def __init__(self, database: Database) -> None:
        """Keep database to open a session for each operation."""
        self.database = database

    def register(self, request: CompanyRequest) -> CompanyResponse:
        """Save the company and its administrator in one transaction.

        If the request asks for a bus, an invented one is saved with them. If its
        data is taken, all is tried again with another one.
        Raises CompanyNameTakenError if another company has the same name, and
        DatabaseUnavailableError if the database cannot be used or the data of
        every invented bus is taken.
        """
        for _ in range(FakeBusConstants.MAX_ATTEMPTS):
            try:
                return self.save(request)
            except IntegrityError as error:
                if self.database.is_rule_broken(
                    error, CompanyConstants.UNIQUE_NAME_INDEX
                ):
                    raise CompanyNameTakenError from error
                if BusRepository.taken_field(error) is None:
                    raise
        # Raised outside the except, because this error is logged with its context,
        # and the one of the database contains the repeated document.
        raise DatabaseUnavailableError(FakeBusConstants.ALL_TAKEN_MESSAGE)

    def save(self, request: CompanyRequest) -> CompanyResponse:
        """Try once to save the company, its administrator and any bus it asks for.

        Raises IntegrityError if a rule of the database is broken, and
        DatabaseUnavailableError if the database cannot be used.
        """
        company = Company(name=request.name, address=request.address)
        administrator = Administrator(
            company=company,
            name=request.administrator.name,
            role=request.administrator.role,
        )
        with self.database.session() as session, session.begin():
            # Adding the administrator also adds its company.
            session.add(administrator)
            session.flush()
            if request.with_bus:
                session.add(BusRepository.new_bus(company.id, FakeBus.create()))
            return CompanyResponse(id=company.id, name=company.name)

    def newest(self, with_buses: bool) -> list[CompanyDetailsResponse]:
        """Return the newest companies with their administrators, newest first.

        If with_buses is true, the companies without buses are left out.
        Raises DatabaseUnavailableError if the database cannot be used.
        """
        # Each company is loaded in the same query as its administrator.
        query = (
            select(Administrator)
            .join(Administrator.company)
            .options(contains_eager(Administrator.company))
            .order_by(Company.created_at.desc())
            .limit(CompanyConstants.NEWEST_COMPANIES_LIMIT)
        )
        if with_buses:
            # A join would repeat a company that has several buses.
            query = query.where(exists().where(Bus.company_id == Company.id))
        with self.database.session() as session:
            return [
                CompanyDetailsResponse(
                    id=administrator.company.id,
                    name=administrator.company.name,
                    address=administrator.company.address,
                    created_at=administrator.company.created_at,
                    administrator=AdministratorResponse(
                        name=administrator.name, role=administrator.role
                    ),
                )
                for administrator in session.scalars(query)
            ]
