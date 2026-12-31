import asyncio
from typing import Any

import httpx
from fastapi import FastAPI

from app.asgi import app
from tests.constants import (
    ApiConstants,
    BusConstants,
    CompanyConstants,
    CompanyStudentConstants,
    SchoolChoiceConstants,
    SchoolConstants,
    StudentConstants,
)


class ApiSupport:
    """Requests to the API in process, shared by the tests that need no server."""

    @staticmethod
    def send(
        api: FastAPI,
        method: str,
        path: str,
        *,
        raise_app_exceptions: bool = True,
        **content: Any,
    ) -> httpx.Response:
        """Send one request to api, with content as httpx's own body options.

        Without raise_app_exceptions, an unhandled error is answered with a 500,
        as a real server does.
        """

        async def send_request() -> httpx.Response:
            """Send the request to the app through an ASGI transport."""
            async with httpx.AsyncClient(
                transport=httpx.ASGITransport(
                    app=api, raise_app_exceptions=raise_app_exceptions
                ),
                base_url=ApiConstants.BASE_URL,
            ) as client:
                return await client.request(method, path, **content)

        return asyncio.run(send_request())

    @staticmethod
    def register(company: Any, *, raise_app_exceptions: bool = True) -> httpx.Response:
        """Send company to the registration endpoint of the real app."""
        return ApiSupport.send(
            app,
            "POST",
            CompanyConstants.COMPANIES_PATH,
            raise_app_exceptions=raise_app_exceptions,
            json=company,
        )

    @staticmethod
    def list_companies(
        *, with_buses: bool = False, raise_app_exceptions: bool = True
    ) -> httpx.Response:
        """Ask the real app for the companies to choose from.

        With with_buses, ask only for the ones that have buses. Without it, the
        request has no parameters.
        """
        return ApiSupport.send(
            app,
            "GET",
            CompanyConstants.COMPANIES_PATH,
            raise_app_exceptions=raise_app_exceptions,
            params=CompanyConstants.WITH_BUSES_QUERY if with_buses else None,
        )

    @staticmethod
    def create_school(
        school: Any, *, raise_app_exceptions: bool = True
    ) -> httpx.Response:
        """Send school to the endpoint of the real app that saves schools."""
        return ApiSupport.send(
            app,
            "POST",
            SchoolConstants.SCHOOLS_PATH,
            raise_app_exceptions=raise_app_exceptions,
            json=school,
        )

    @staticmethod
    def save_bus(
        company_id: int, bus: Any, *, raise_app_exceptions: bool = True
    ) -> httpx.Response:
        """Send bus to the endpoint of the real app that saves buses of company_id."""
        return ApiSupport.send(
            app,
            "POST",
            BusConstants.BUSES_PATH.format(company_id=company_id),
            raise_app_exceptions=raise_app_exceptions,
            json=bus,
        )

    @staticmethod
    def list_buses(
        company_id: int, *, raise_app_exceptions: bool = True
    ) -> httpx.Response:
        """Ask the real app for the buses of company_id."""
        return ApiSupport.send(
            app,
            "GET",
            BusConstants.BUSES_PATH.format(company_id=company_id),
            raise_app_exceptions=raise_app_exceptions,
        )

    @staticmethod
    def save_student(
        school_id: int, student: Any, *, raise_app_exceptions: bool = True
    ) -> httpx.Response:
        """Send student to the endpoint of the real app that saves those of school_id."""
        return ApiSupport.send(
            app,
            "POST",
            StudentConstants.STUDENTS_PATH.format(school_id=school_id),
            raise_app_exceptions=raise_app_exceptions,
            json=student,
        )

    @staticmethod
    def list_schools(*, raise_app_exceptions: bool = True) -> httpx.Response:
        """Ask the real app for the schools to choose from."""
        return ApiSupport.send(
            app,
            "GET",
            SchoolConstants.SCHOOLS_PATH,
            raise_app_exceptions=raise_app_exceptions,
        )

    @staticmethod
    def list_students(
        school_id: int, *, raise_app_exceptions: bool = True
    ) -> httpx.Response:
        """Ask the real app for the students of school_id."""
        return ApiSupport.send(
            app,
            "GET",
            StudentConstants.STUDENTS_PATH.format(school_id=school_id),
            raise_app_exceptions=raise_app_exceptions,
        )

    @staticmethod
    def replace_companies(
        school_id: int, company_ids: list[int], *, raise_app_exceptions: bool = True
    ) -> httpx.Response:
        """Ask the real app to leave school_id with only the companies given."""
        return ApiSupport.send(
            app,
            "PUT",
            SchoolChoiceConstants.COMPANIES_PATH.format(school_id=school_id),
            raise_app_exceptions=raise_app_exceptions,
            json={"company_ids": company_ids},
        )

    @staticmethod
    def save_company_student(
        company_id: int, student: Any, *, raise_app_exceptions: bool = True
    ) -> httpx.Response:
        """Send student to the endpoint of the real app that seats it in company_id."""
        return ApiSupport.send(
            app,
            "POST",
            CompanyStudentConstants.STUDENTS_PATH.format(company_id=company_id),
            raise_app_exceptions=raise_app_exceptions,
            json=student,
        )

    @staticmethod
    def list_company_students(
        company_id: int, *, raise_app_exceptions: bool = True
    ) -> httpx.Response:
        """Ask the real app for the students in the buses of company_id."""
        return ApiSupport.send(
            app,
            "GET",
            CompanyStudentConstants.STUDENTS_PATH.format(company_id=company_id),
            raise_app_exceptions=raise_app_exceptions,
        )

    @staticmethod
    def list_company_schools(
        company_id: int, *, raise_app_exceptions: bool = True
    ) -> httpx.Response:
        """Ask the real app for the schools that work with company_id."""
        return ApiSupport.send(
            app,
            "GET",
            CompanyStudentConstants.SCHOOLS_PATH.format(company_id=company_id),
            raise_app_exceptions=raise_app_exceptions,
        )
