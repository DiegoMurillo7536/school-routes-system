from collections.abc import Iterable
from datetime import datetime
from typing import Any

import httpx

from tests.api_support import ApiSupport
from tests.constants import (
    ApiConstants,
    CompanyConstants,
    SchoolChoiceConstants,
    SchoolConstants,
    StudentConstants,
)
from tests.database_support import PostgresDatabase


class SchoolChoiceSupport:
    """Saved data and expected answers shared by the school choice tests."""

    @staticmethod
    def save_schools(database: PostgresDatabase) -> list[int]:
        """Save DATED_SCHOOLS straight in database and return their ids in order."""
        return [
            database.insert(SchoolConstants.SCHOOLS_TABLE, school)
            for school in SchoolChoiceConstants.DATED_SCHOOLS
        ]

    @staticmethod
    def link(
        database: PostgresDatabase, school_id: int, company_ids: list[int]
    ) -> None:
        """Link the school to the companies, in the order given."""
        for company_id in company_ids:
            database.insert(
                SchoolConstants.SCHOOL_COMPANY_TABLE,
                {"school_id": school_id, "company_id": company_id},
            )

    @staticmethod
    def save_students(
        database: PostgresDatabase, school_id: int, students: Iterable[dict[str, Any]]
    ) -> list[int]:
        """Save students straight in database, with their dates, and return their ids."""
        ids = []
        for saved in students:
            parent_id = database.insert(StudentConstants.PARENTS_TABLE, saved["parent"])
            ids.append(
                database.insert(
                    StudentConstants.STUDENTS_TABLE,
                    {
                        **saved["student"],
                        "school_id": school_id,
                        "parent_id": parent_id,
                        "created_at": saved["created_at"],
                    },
                )
            )
        return ids

    @staticmethod
    def create_school(name: str, company_ids: list[int]) -> int:
        """Save a school with its companies through the API and return its id."""
        response = ApiSupport.create_school({"name": name, "company_ids": company_ids})
        assert response.status_code == 201, response.text
        return response.json()["id"]

    @staticmethod
    def listed_company(position: int, company_id: int) -> dict[str, Any]:
        """Return the company at position of COMPANY_NAMES as the API lists it."""
        return {
            "id": company_id,
            "name": SchoolConstants.COMPANY_NAMES[position],
            "address": CompanyConstants.OTHER_ADDRESS,
        }

    @staticmethod
    def listed_school(
        position: int,
        school_id: int,
        companies: list[dict[str, Any]],
        student_count: int,
    ) -> dict[str, Any]:
        """Return the school at position of DATED_SCHOOLS as listed, with its date."""
        school = SchoolChoiceConstants.DATED_SCHOOLS[position]
        return {
            "id": school_id,
            "name": school["name"],
            "created_at": datetime.fromisoformat(school["created_at"]),
            "companies": companies,
            "student_count": student_count,
        }

    @staticmethod
    def listed_student(position: int, student_id: int) -> dict[str, Any]:
        """Return the student at position of DATED_STUDENTS as the API lists it."""
        saved = SchoolChoiceConstants.DATED_STUDENTS[position]
        return {
            "id": student_id,
            "student": {
                field: saved["student"][field] for field in ("name", "course", "shift")
            },
            "parent": {"name": saved["parent"]["name"]},
        }

    @staticmethod
    def assert_not_logged(log: str) -> None:
        """Assert that log has no name, document or phone of a saved student."""
        students = (
            *SchoolChoiceConstants.DATED_STUDENTS,
            SchoolChoiceConstants.OTHER_SCHOOL_STUDENT,
        )
        private = [
            value
            for saved in students
            for value in (
                saved["student"]["name"],
                saved["student"]["document"],
                *saved["parent"].values(),
            )
        ]
        leaked = [value for value in private if value in log]
        assert leaked == [], "the log contains the data of a student or a parent"

    @staticmethod
    def assert_unavailable(response: httpx.Response) -> None:
        """Assert that response is the shared 503 and nothing else."""
        assert response.status_code == 503, response.text
        assert response.json() == ApiConstants.UNAVAILABLE_ANSWER
