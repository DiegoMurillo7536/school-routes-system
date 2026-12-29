from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import joinedload

from app.constants import BusConstants
from app.database import Database
from app.exceptions import BusFieldTakenError, UnknownCompanyError
from app.models import Bus, Conductor, Monitor
from app.schemas import BusRequest, BusResponse, CrewMemberResponse


class BusRepository:
    """The buses saved in the database."""

    def __init__(self, database: Database) -> None:
        """Keep database to open a session for each operation."""
        self.database = database

    def save(self, company_id: int, request: BusRequest) -> BusResponse:
        """Save a bus of the company, its conductor and its monitor in one transaction.

        Raises UnknownCompanyError if the company is not registered,
        BusFieldTakenError if a value that cannot be repeated already is, and
        DatabaseUnavailableError if the database cannot be used.
        """
        bus = self.new_bus(company_id, request)
        try:
            with self.database.session() as session, session.begin():
                # Adding the bus also adds its conductor and its monitor.
                session.add(bus)
                session.flush()
                return self.response_of(bus)
        except IntegrityError as error:
            if self.database.is_rule_broken(error, BusConstants.COMPANY_FOREIGN_KEY):
                raise UnknownCompanyError from error
            field = self.taken_field(error)
            if field is not None:
                raise BusFieldTakenError(field) from error
            raise

    def newest(self, company_id: int) -> list[BusResponse]:
        """Return the newest buses of the company with their crews, newest first.

        A company that is not registered has none. Raises
        DatabaseUnavailableError if the database cannot be used.
        """
        # Each bus is loaded in the same query as its conductor and its monitor.
        query = (
            select(Bus)
            .where(Bus.company_id == company_id)
            .options(
                joinedload(Bus.conductor, innerjoin=True),
                joinedload(Bus.monitor, innerjoin=True),
            )
            .order_by(Bus.created_at.desc(), Bus.id.desc())
            .limit(BusConstants.NEWEST_BUSES_LIMIT)
        )
        with self.database.session() as session:
            return [self.response_of(bus) for bus in session.scalars(query)]

    @staticmethod
    def new_bus(company_id: int, request: BusRequest) -> Bus:
        """Return a bus of the company, with its crew, to add to a session."""
        return Bus(
            company_id=company_id,
            plate=request.plate,
            model=request.model,
            color=request.color,
            conductor=Conductor(**request.conductor.model_dump()),
            monitor=Monitor(**request.monitor.model_dump()),
        )

    @staticmethod
    def taken_field(error: IntegrityError) -> str | None:
        """Return the field of the bus whose value is taken, if that caused error."""
        for index, field in BusConstants.FIELD_BY_UNIQUE_INDEX.items():
            if Database.is_rule_broken(error, index):
                return field
        return None

    @staticmethod
    def response_of(bus: Bus) -> BusResponse:
        """Return the bus as the API answers it, with only the names of its crew."""
        return BusResponse(
            id=bus.id,
            plate=bus.plate,
            model=bus.model,
            color=bus.color,
            conductor=CrewMemberResponse(name=bus.conductor.name),
            monitor=CrewMemberResponse(name=bus.monitor.name),
        )
