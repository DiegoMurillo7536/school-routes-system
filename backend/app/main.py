from collections.abc import Callable

from fastapi import FastAPI, HTTPException, Response, status

from app.constants import CompanyConstants
from app.exceptions import CompanyNameTakenError
from app.schemas import CompanyRequest, CompanyResponse


class SchoolRouteApi:
    """The HTTP API, which reaches the database through injected collaborators."""

    def __init__(
        self,
        database_check: Callable[[], bool],
        company_registration: Callable[[CompanyRequest], CompanyResponse] | None = None,
    ) -> None:
        """Keep the health probe and, if given, the company registration."""
        self.database_check = database_check
        self.company_registration = company_registration

    def build(self) -> FastAPI:
        """Build the FastAPI app with a route for each collaborator it was given."""
        app = FastAPI()
        app.get("/health")(self.health)
        if self.company_registration is not None:
            app.post(
                CompanyConstants.COMPANIES_PATH, status_code=status.HTTP_201_CREATED
            )(self.register_company)
        return app

    def health(self, response: Response) -> dict[str, str]:
        """Report API and database status, answering 503 when the database is down."""
        if self.database_check():
            return {"api": "ok", "database": "ok"}
        response.status_code = 503
        return {"api": "ok", "database": "unavailable"}

    def register_company(self, company: CompanyRequest) -> CompanyResponse:
        """Return the saved company, answering 409 when its name is taken."""
        try:
            return self.company_registration(company)
        except CompanyNameTakenError as error:
            raise HTTPException(
                status.HTTP_409_CONFLICT, CompanyConstants.NAME_TAKEN_MESSAGE
            ) from error
