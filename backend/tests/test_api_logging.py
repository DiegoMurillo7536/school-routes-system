import json
import logging
import re
import subprocess
import sys
from typing import Any

import httpx
import pytest
from pydantic import BaseModel

from app.main import SchoolRouteApi
from tests.api_support import ApiSupport
from tests.bus_support import BusSupport
from tests.company_support import CompanySupport
from tests.constants import (
    BusConstants,
    CompanyConstants,
    MigrationConstants,
    PostgresConstants,
    RequestLoggingConstants,
    StudentConstants,
)
from tests.student_support import StudentSupport


class LoggedMessage(BaseModel):
    """What one log message says about a request or about its response."""

    kind: str
    target: str
    status: int | None = None
    body: Any

    @classmethod
    def from_match(cls, match: re.Match[str]) -> LoggedMessage:
        """Read the parts of a message, with its body parsed if it is JSON."""
        body = match["body"]
        markers = (RequestLoggingConstants.NO_BODY, RequestLoggingConstants.NOT_JSON)
        return cls(
            kind=match["request"] or match["response"],
            target=match["request_target"] or match["response_target"],
            status=match["status"],
            body=body if body in markers else json.loads(body),
        )

    @classmethod
    def from_records(cls, caplog: pytest.LogCaptureFixture) -> list[LoggedMessage]:
        """Return the captured messages of the request logger, all of them INFO."""
        messages = []
        for record in caplog.records:
            if record.name != RequestLoggingConstants.LOGGER_NAME:
                continue
            message = record.getMessage()
            match = re.fullmatch(RequestLoggingConstants.MESSAGE_PATTERN, message)
            assert match, f"unexpected message format: {message!r}"
            assert record.levelno == logging.INFO, record
            messages.append(cls.from_match(match))
        return messages

    @classmethod
    def from_output(cls, output: str) -> list[LoggedMessage]:
        """Return the messages in a program's output, whatever precedes them."""
        return [
            cls.from_match(match)
            for match in re.finditer(RequestLoggingConstants.MESSAGE_PATTERN, output)
        ]

    @classmethod
    def exchange(
        cls, target: str, request_body: Any, status: int, response_body: Any
    ) -> list[LoggedMessage]:
        """Return the two messages expected for one request and its response."""
        return [
            cls(kind="Request", target=target, body=request_body),
            cls(kind="Response", target=target, status=status, body=response_body),
        ]


class TestApiLogging:
    """Scenarios for logging the input and the output of every request."""

    REGISTER = f"POST {CompanyConstants.COMPANIES_PATH}"
    HEALTH = f"GET {RequestLoggingConstants.HEALTH_PATH}"

    @pytest.fixture(autouse=True)
    def capture_info(self, caplog) -> None:
        """Capture INFO records, which pytest leaves out by default."""
        caplog.set_level(logging.INFO)

    @staticmethod
    def without_administrator(company: dict[str, Any]) -> dict[str, Any]:
        """Return company as it must be logged, with its administrator hidden."""
        return {**company, "administrator": RequestLoggingConstants.HIDDEN}

    @staticmethod
    def without_crew(bus: dict[str, Any]) -> dict[str, Any]:
        """Return bus as it must be logged, with its conductor and monitor hidden."""
        hidden = RequestLoggingConstants.HIDDEN
        return {**bus, "conductor": hidden, "monitor": hidden}

    @staticmethod
    def without_inputs(response: httpx.Response) -> dict[str, Any]:
        """Return a 422 answer as it must be logged, with each input hidden."""
        return {
            "detail": [
                {**error, "input": RequestLoggingConstants.HIDDEN}
                for error in response.json()["detail"]
            ]
        }

    def test_registering_a_company_is_logged_without_its_administrator(
        self, database, caplog
    ):
        """A 201 logs the company sent and the answer, but no administrator."""
        # Arrange: the accent must stay readable in the log.
        company = CompanySupport.other_registration(CompanyConstants.ACCENTED_NAME)

        # Act
        response = ApiSupport.register(company)

        # Assert
        assert response.status_code == 201, response.text
        saved = database.rows(CompanyConstants.COMPANIES_TABLE)[0]
        assert LoggedMessage.from_records(caplog) == LoggedMessage.exchange(
            self.REGISTER,
            self.without_administrator(company),
            201,
            {"id": saved["id"], "name": CompanyConstants.ACCENTED_NAME},
        )
        assert caplog.text.count(CompanyConstants.ACCENTED_NAME) == 2
        assert CompanyConstants.OTHER_ADMINISTRATOR["name"] not in caplog.text

    def test_58_s8_saving_a_bus_is_logged_without_its_conductor_and_its_monitor(
        self, database, caplog
    ):
        """Issue 58 S8: a 201 logs the bus sent and the answer, but not its crew."""
        # Arrange
        registered = ApiSupport.register(CompanySupport.registration())
        assert registered.status_code == 201, registered.text
        company_id = registered.json()["id"]
        caplog.clear()
        bus = BusSupport.bus()

        # Act
        response = ApiSupport.save_bus(company_id, bus)

        # Assert
        assert response.status_code == 201, response.text
        saved = database.rows(BusConstants.BUSES_TABLE)[0]
        path = BusConstants.BUSES_PATH.format(company_id=company_id)
        assert LoggedMessage.from_records(caplog) == LoggedMessage.exchange(
            f"POST {path}",
            self.without_crew(bus),
            201,
            self.without_crew({"id": saved["id"], **BusConstants.BUS}),
        )
        private = [*BusConstants.CONDUCTOR.values(), *BusConstants.MONITOR.values()]
        leaked = [value for value in private if value in caplog.text]
        assert leaked == [], "the log contains the data of the crew"

    def test_64_s1_2_saving_a_student_is_logged_without_the_student_and_the_parent(
        self, database, caplog
    ):
        """Issue 64 S1.2: a 201 is logged with the student and the parent hidden."""
        # Arrange
        school_id, _ = StudentSupport.register_schools()
        caplog.clear()

        # Act
        response = ApiSupport.save_student(school_id, StudentSupport.student())

        # Assert
        assert response.status_code == 201, response.text
        saved = database.rows(StudentConstants.STUDENTS_TABLE)[0]
        path = StudentConstants.STUDENTS_PATH.format(school_id=school_id)
        hidden = RequestLoggingConstants.HIDDEN
        assert LoggedMessage.from_records(caplog) == LoggedMessage.exchange(
            f"POST {path}",
            {"student": hidden, "parent": hidden},
            201,
            {"id": saved["id"]},
        )
        private = [
            *StudentConstants.STUDENT.values(),
            *StudentConstants.PARENT.values(),
        ]
        leaked = [value for value in private if value in caplog.text]
        assert leaked == [], "the log contains the data of the student or the parent"

    def test_a_repeated_name_is_logged_with_its_409(self, database, caplog):
        """A 409 logs the company sent and the answer."""
        # Arrange
        first = ApiSupport.register(CompanySupport.registration())
        assert first.status_code == 201, first.text
        caplog.clear()
        repeated = CompanySupport.other_registration(CompanyConstants.COMPANY["name"])

        # Act
        response = ApiSupport.register(repeated)

        # Assert
        assert response.status_code == 409, response.text
        assert LoggedMessage.from_records(caplog) == LoggedMessage.exchange(
            self.REGISTER, self.without_administrator(repeated), 409, response.json()
        )

    def test_an_invalid_administrator_is_logged_with_its_422_but_not_its_name(
        self, database, caplog
    ):
        """A 422 repeats the name to the visitor, but no log record has it."""
        # Arrange
        name = RequestLoggingConstants.LONG_ADMINISTRATOR_NAME
        company = CompanySupport.registration_with({"administrator.name": name})

        # Act
        response = ApiSupport.register(company)

        # Assert
        assert response.status_code == 422, response.text
        assert [error["input"] for error in response.json()["detail"]] == [name]
        assert LoggedMessage.from_records(caplog) == LoggedMessage.exchange(
            self.REGISTER,
            self.without_administrator(company),
            422,
            self.without_inputs(response),
        )
        assert name not in caplog.text

    def test_private_values_are_hidden_at_any_depth(self, database, caplog):
        """Administrators and inputs inside other values are hidden too."""
        # Arrange
        private = CompanyConstants.ADMINISTRATOR
        hidden = RequestLoggingConstants.HIDDEN
        body = [{"company": {"administrator": private, "input": private}}]

        # Act
        response = ApiSupport.register(body)

        # Assert
        assert response.status_code == 422, response.text
        assert LoggedMessage.from_records(caplog) == LoggedMessage.exchange(
            self.REGISTER,
            [{"company": {"administrator": hidden, "input": hidden}}],
            422,
            self.without_inputs(response),
        )
        assert private["name"] not in caplog.text

    def test_an_unavailable_database_is_logged_with_its_503(self, database, caplog):
        """A 503 logs the company sent and the answer."""
        # Arrange
        company = CompanySupport.registration()

        # Act
        with database.unavailable():
            response = ApiSupport.register(company, raise_app_exceptions=False)

        # Assert
        assert response.status_code == 503, response.text
        assert LoggedMessage.from_records(caplog) == LoggedMessage.exchange(
            self.REGISTER, self.without_administrator(company), 503, response.json()
        )

    def test_a_failed_insert_is_logged_without_the_administrator(
        self, database, caplog
    ):
        """A 503 while saving logs its cause, but not the administrator's data."""
        # Arrange
        company = CompanySupport.registration()
        database.fail_inserts(CompanyConstants.ADMINISTRATORS_TABLE)

        # Act
        response = ApiSupport.register(company, raise_app_exceptions=False)

        # Assert
        assert response.status_code == 503, response.text
        assert database.rows(CompanyConstants.COMPANIES_TABLE) == []
        assert database.rows(CompanyConstants.ADMINISTRATORS_TABLE) == []
        failures = [
            record
            for record in caplog.records
            if record.getMessage()
            == RequestLoggingConstants.REGISTRATION_FAILED_MESSAGE
        ]
        assert [bool(record.exc_info) for record in failures] == [True]
        assert PostgresConstants.DISK_FULL_MESSAGE in caplog.text
        # The captured text includes the tracebacks.
        leaked = [
            value
            for value in company["administrator"].values()
            if value in caplog.text
        ]
        assert leaked == [], "the log contains the administrator's data"

    @pytest.mark.parametrize(
        ("reachable", "status", "database_status"),
        [(True, 200, "ok"), (False, 503, "unavailable")],
    )
    def test_a_request_without_a_body_is_logged_with_a_dash(
        self, caplog, reachable, status, database_status
    ):
        """GET /health logs a dash as its input, and its answer."""
        # Arrange: database_check is the seam that replaces a live database.
        api = SchoolRouteApi(database_check=lambda: reachable).build()

        # Act
        response = ApiSupport.send(api, "GET", RequestLoggingConstants.HEALTH_PATH)

        # Assert
        assert response.status_code == status, response.text
        assert LoggedMessage.from_records(caplog) == LoggedMessage.exchange(
            self.HEALTH,
            RequestLoggingConstants.NO_BODY,
            status,
            {"api": "ok", "database": database_status},
        )

    def test_a_body_that_is_not_json_is_not_copied_to_the_log(self, caplog):
        """A malformed body is logged as not JSON, with its 422 answer."""
        # Arrange: no company is registered, so no database is needed.
        api = SchoolRouteApi(
            database_check=lambda: True, company_registration=lambda company: None
        ).build()

        # Act
        response = ApiSupport.send(
            api,
            "POST",
            CompanyConstants.COMPANIES_PATH,
            content=RequestLoggingConstants.MALFORMED_BODY.encode(),
            headers=RequestLoggingConstants.JSON_HEADERS,
        )

        # Assert
        assert response.status_code == 422, response.text
        assert LoggedMessage.from_records(caplog) == LoggedMessage.exchange(
            self.REGISTER,
            RequestLoggingConstants.NOT_JSON,
            422,
            self.without_inputs(response),
        )
        assert RequestLoggingConstants.MALFORMED_BODY not in caplog.text

    def test_the_running_server_writes_both_records(self, database):
        """With uvicorn's own logging, both records reach the server's output."""
        # Act: a new process has no logging that pytest set up.
        served = subprocess.run(
            [sys.executable, "-m", RequestLoggingConstants.SERVE_ONE_REQUEST_MODULE],
            cwd=MigrationConstants.BACKEND_DIR,
            capture_output=True,
            text=True,
            timeout=RequestLoggingConstants.SERVE_TIMEOUT_SECONDS,
        )

        # Assert
        output = served.stdout + served.stderr
        assert served.returncode == 0, output
        assert LoggedMessage.from_output(output) == LoggedMessage.exchange(
            self.HEALTH,
            RequestLoggingConstants.NO_BODY,
            200,
            {"api": "ok", "database": "ok"},
        ), output
