from sqlalchemy.exc import IntegrityError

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
        bus = Bus(
            company_id=company_id,
            plate=request.plate,
            model=request.model,
            color=request.color,
            conductor=Conductor(**request.conductor.model_dump()),
            monitor=Monitor(**request.monitor.model_dump()),
        )
        try:
            with self.database.session() as session, session.begin():
                # Adding the bus also adds its conductor and its monitor.
                session.add(bus)
                session.flush()
                return BusResponse(
                    id=bus.id,
                    plate=bus.plate,
                    model=bus.model,
                    color=bus.color,
                    conductor=CrewMemberResponse(name=bus.conductor.name),
                    monitor=CrewMemberResponse(name=bus.monitor.name),
                )
        except IntegrityError as error:
            if self.database.is_rule_broken(error, BusConstants.COMPANY_FOREIGN_KEY):
                raise UnknownCompanyError from error
            for index, field in BusConstants.FIELD_BY_UNIQUE_INDEX.items():
                if self.database.is_rule_broken(error, index):
                    raise BusFieldTakenError(field) from error
            raise
