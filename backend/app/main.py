import logging
from collections.abc import Callable

from fastapi import FastAPI, HTTPException, Response, status

from app.constants import (
    ApiConstants,
    BusConstants,
    CompanyConstants,
    SchoolConstants,
    StudentConstants,
)
from app.exceptions import (
    BusFieldTakenError,
    CompanyNameTakenError,
    DatabaseUnavailableError,
    SchoolNameTakenError,
    StudentDocumentTakenError,
    UnknownCompanyError,
    UnknownSchoolError,
)
from app.request_logging import RequestLoggingMiddleware
from app.schemas import (
    BusRequest,
    BusResponse,
    CompanyDetailsResponse,
    CompanyRequest,
    CompanyResponse,
    SavedId,
    SchoolRequest,
    SchoolResponse,
    StudentRequest,
    StudentResponse,
)

logger = logging.getLogger(__name__)


class SchoolRouteApi:
    """The HTTP API, which reaches the database through injected collaborators."""

    def __init__(
        self,
        database_check: Callable[[], bool],
        company_registration: Callable[[CompanyRequest], CompanyResponse] | None = None,
        newest_companies: Callable[[bool], list[CompanyDetailsResponse]] | None = None,
        school_creation: Callable[[SchoolRequest], SchoolResponse] | None = None,
        bus_saving: Callable[[int, BusRequest], BusResponse] | None = None,
        newest_buses: Callable[[int], list[BusResponse]] | None = None,
        student_saving: Callable[[int, StudentRequest], StudentResponse] | None = None,
    ) -> None:
        """Keep the health probe and, if given, the other operations."""
        self.database_check = database_check
        self.company_registration = company_registration
        self.newest_companies = newest_companies
        self.school_creation = school_creation
        self.bus_saving = bus_saving
        self.newest_buses = newest_buses
        self.student_saving = student_saving

    def build(self) -> FastAPI:
        """Build the FastAPI app with a route for each collaborator it was given."""
        app = FastAPI()
        app.add_middleware(RequestLoggingMiddleware)
        app.get("/health")(self.health)
        if self.company_registration is not None:
            app.post(
                CompanyConstants.COMPANIES_PATH, status_code=status.HTTP_201_CREATED
            )(self.register_company)
        if self.newest_companies is not None:
            app.get(CompanyConstants.COMPANIES_PATH)(self.list_companies)
        if self.school_creation is not None:
            app.post(SchoolConstants.SCHOOLS_PATH, status_code=status.HTTP_201_CREATED)(
                self.create_school
            )
        if self.bus_saving is not None:
            app.post(BusConstants.BUSES_PATH, status_code=status.HTTP_201_CREATED)(
                self.save_bus
            )
        if self.newest_buses is not None:
            app.get(BusConstants.BUSES_PATH)(self.list_buses)
        if self.student_saving is not None:
            app.post(
                StudentConstants.STUDENTS_PATH, status_code=status.HTTP_201_CREATED
            )(self.save_student)
        return app

    def health(self, response: Response) -> dict[str, str]:
        """Report API and database status, answering 503 when the database is down."""
        if self.database_check():
            return {"api": "ok", "database": "ok"}
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return {"api": "ok", "database": "unavailable"}

    def list_companies(self, with_buses: bool = False) -> list[CompanyDetailsResponse]:
        """Return the newest companies with their details, newest first.

        If with_buses is true, the companies without buses are left out.
        Answers 503 when the database is unavailable.
        """
        try:
            return self.newest_companies(with_buses)
        except DatabaseUnavailableError as error:
            raise self.unavailable("Could not list the companies") from error

    def register_company(self, company: CompanyRequest) -> CompanyResponse:
        """Return the saved company.

        Answers 409 when its name is taken and 503 when the database is unavailable.
        """
        try:
            return self.company_registration(company)
        except CompanyNameTakenError as error:
            raise HTTPException(
                status.HTTP_409_CONFLICT, CompanyConstants.NAME_TAKEN_MESSAGE
            ) from error
        except DatabaseUnavailableError as error:
            raise self.unavailable("Could not register a company") from error

    def create_school(self, school: SchoolRequest) -> SchoolResponse:
        """Return the saved school.

        Answers 409 when its name is taken, 422 when one of its companies is not
        registered and 503 when the database is unavailable.
        """
        try:
            return self.school_creation(school)
        except SchoolNameTakenError as error:
            raise HTTPException(
                status.HTTP_409_CONFLICT, SchoolConstants.NAME_TAKEN_MESSAGE
            ) from error
        except UnknownCompanyError as error:
            raise HTTPException(
                status.HTTP_422_UNPROCESSABLE_CONTENT,
                SchoolConstants.UNKNOWN_COMPANY_MESSAGE,
            ) from error
        except DatabaseUnavailableError as error:
            raise self.unavailable("Could not create a school") from error

    def save_bus(self, company_id: SavedId, bus: BusRequest) -> BusResponse:
        """Return the saved bus of the company.

        Answers 404 when the company is not registered, 409, with the field to
        blame, when a value that cannot be repeated already is, and 503 when the
        database is unavailable.
        """
        try:
            return self.bus_saving(company_id, bus)
        except UnknownCompanyError as error:
            raise HTTPException(
                status.HTTP_404_NOT_FOUND, BusConstants.UNKNOWN_COMPANY_MESSAGE
            ) from error
        except BusFieldTakenError as error:
            raise self.field_taken(
                error.field, BusConstants.TAKEN_MESSAGE_BY_FIELD[error.field]
            ) from error
        except DatabaseUnavailableError as error:
            raise self.unavailable("Could not save a bus") from error

    def list_buses(self, company_id: SavedId) -> list[BusResponse]:
        """Return the newest buses of the company, newest first.

        The list is empty when the company has none or is not registered.
        Answers 503 when the database is unavailable.
        """
        try:
            return self.newest_buses(company_id)
        except DatabaseUnavailableError as error:
            raise self.unavailable("Could not list the buses") from error

    def save_student(
        self, school_id: SavedId, student: StudentRequest
    ) -> StudentResponse:
        """Return the id of the saved student of the school.

        Answers 404 when the school is not registered, 409, with the field to blame,
        when the document of the student already is, and 503 when the database is
        unavailable.
        """
        try:
            return self.student_saving(school_id, student)
        except UnknownSchoolError as error:
            raise HTTPException(
                status.HTTP_404_NOT_FOUND, StudentConstants.UNKNOWN_SCHOOL_MESSAGE
            ) from error
        except StudentDocumentTakenError as error:
            raise self.field_taken(
                StudentConstants.DOCUMENT_FIELD,
                StudentConstants.DOCUMENT_TAKEN_MESSAGE,
            ) from error
        except DatabaseUnavailableError as error:
            raise self.unavailable("Could not save a student") from error

    @staticmethod
    def field_taken(field: str, message: str) -> HTTPException:
        """Return the 409 to raise when the value of field cannot be repeated."""
        return HTTPException(
            status.HTTP_409_CONFLICT, {"field": field, "message": message}
        )

    @staticmethod
    def unavailable(failure: str) -> HTTPException:
        """Log failure with the error being handled, and return the 503 to raise."""
        # The cause can contain connection details, so it is only logged.
        logger.exception(failure)
        return HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            ApiConstants.DATABASE_UNAVAILABLE_MESSAGE,
        )
