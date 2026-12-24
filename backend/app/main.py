import logging
from collections.abc import Callable

from fastapi import FastAPI, HTTPException, Response, status

from app.constants import CompanyConstants
from app.exceptions import CompanyNameTakenError, DatabaseUnavailableError
from app.request_logging import RequestLoggingMiddleware
from app.schemas import CompanyDetailsResponse, CompanyRequest, CompanyResponse

logger = logging.getLogger(__name__)


class SchoolRouteApi:
    """The HTTP API, which reaches the database through injected collaborators."""

    def __init__(
        self,
        database_check: Callable[[], bool],
        company_registration: Callable[[CompanyRequest], CompanyResponse] | None = None,
        newest_companies: Callable[[], list[CompanyDetailsResponse]] | None = None,
    ) -> None:
        """Keep the health probe and, if given, the company operations."""
        self.database_check = database_check
        self.company_registration = company_registration
        self.newest_companies = newest_companies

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
        return app

    def health(self, response: Response) -> dict[str, str]:
        """Report API and database status, answering 503 when the database is down."""
        if self.database_check():
            return {"api": "ok", "database": "ok"}
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return {"api": "ok", "database": "unavailable"}

    def list_companies(self) -> list[CompanyDetailsResponse]:
        """Return the newest companies with their details, newest first.

        Answers 503 when the database is unavailable.
        """
        try:
            return self.newest_companies()
        except DatabaseUnavailableError as error:
            # The cause can contain connection details, so it is only logged.
            logger.exception("Could not list the companies")
            raise HTTPException(
                status.HTTP_503_SERVICE_UNAVAILABLE,
                CompanyConstants.DATABASE_UNAVAILABLE_MESSAGE,
            ) from error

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
            # The cause can contain connection details, so it is only logged.
            logger.exception("Could not register a company")
            raise HTTPException(
                status.HTTP_503_SERVICE_UNAVAILABLE,
                CompanyConstants.DATABASE_UNAVAILABLE_MESSAGE,
            ) from error
