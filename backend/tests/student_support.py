from concurrent.futures import ThreadPoolExecutor
from typing import Any

import httpx
import pytest

from tests.api_support import ApiSupport
from tests.company_support import CompanySupport
from tests.constants import ApiConstants, StudentConstants
from tests.database_support import PostgresDatabase
from tests.school_support import SchoolSupport


class StudentSupport:
    """Student data and database reads shared by the student tests."""

    @staticmethod
    def student() -> dict[str, Any]:
        """Return a new, valid request body for saving a student with its parent."""
        return {
            "student": {**StudentConstants.STUDENT},
            "parent": {**StudentConstants.PARENT},
        }

    @staticmethod
    def student_with(values: dict[str, str]) -> dict[str, Any]:
        """Return a valid request body with values replaced by their field path."""
        return CompanySupport.with_values(StudentSupport.student(), values)

    @staticmethod
    def invalid_values() -> list[Any]:
        """Return a test case for each field with each value a student must reject."""
        return [
            *CompanySupport.invalid_values(StudentConstants.FIELD_LIMITS),
            pytest.param("student.shift", "", id="student.shift-empty"),
            pytest.param(
                "student.shift",
                StudentConstants.UNKNOWN_SHIFT,
                id="student.shift-unknown",
            ),
            pytest.param(
                "student.shift",
                StudentConstants.SHIFT_IN_CAPITALS,
                id="student.shift-in-capitals",
            ),
        ]

    @staticmethod
    def sibling() -> dict[str, Any]:
        """Return a body for the brother, whose parent has other data typed."""
        return {
            "student": {**StudentConstants.SIBLING},
            "parent": {**StudentConstants.PARENT_TYPED_AGAIN},
        }

    @staticmethod
    def repeated_student(spaces: str = "") -> dict[str, Any]:
        """Return a body for another student with the document of student().

        The text of spaces, none by default, goes on both sides of the document.
        """
        document = f"{spaces}{StudentConstants.REPEATED_STUDENT['document']}{spaces}"
        return {
            "student": {**StudentConstants.REPEATED_STUDENT, "document": document},
            "parent": {**StudentConstants.OTHER_PARENT},
        }

    @staticmethod
    def saved_rows(database: PostgresDatabase) -> dict[str, list[dict[str, Any]]]:
        """Return the saved students and parents, by the name of the table."""
        return {table: database.rows(table) for table in StudentConstants.TABLES}

    @staticmethod
    def save_during_parent_insert(
        database: PostgresDatabase, school_id: int
    ) -> tuple[int, httpx.Response]:
        """Save sibling() while another transaction is still saving its parent.

        That transaction saves PARENT, and is committed once the request waits for
        it or has finished. Return the id of PARENT and the answer to the request.
        """
        timeout = StudentConstants.SAVING_TIMEOUT_SECONDS
        with ThreadPoolExecutor(max_workers=1) as executor:
            with database.inserting(
                StudentConstants.PARENTS_TABLE, StudentConstants.PARENT
            ) as parent_id:
                request = executor.submit(
                    ApiSupport.save_student,
                    school_id,
                    StudentSupport.sibling(),
                    raise_app_exceptions=False,
                )
                database.wait_until_blocked(request, timeout)
            return parent_id, request.result(timeout)

    @staticmethod
    def register_schools() -> list[int]:
        """Save SCHOOL_NAMES through the API and return their ids in order."""
        company_ids = SchoolSupport.register_companies()
        ids = []
        for name in StudentConstants.SCHOOL_NAMES:
            response = ApiSupport.create_school(
                {"name": name, "company_ids": company_ids}
            )
            assert response.status_code == 201, response.text
            ids.append(response.json()["id"])
        return ids

    @staticmethod
    def assert_unavailable(response: httpx.Response, log: str) -> None:
        """Assert that response is the shared 503, without the sent data in log."""
        assert response.status_code == 503, response.text
        # The whole answer, so it cannot also contain the data sent.
        assert response.json() == ApiConstants.UNAVAILABLE_ANSWER
        private = [
            StudentConstants.STUDENT["name"],
            StudentConstants.STUDENT["document"],
            StudentConstants.STUDENT["course"],
            *StudentConstants.PARENT.values(),
        ]
        leaked = [value for value in private if value in log]
        assert leaked == [], "the log contains the data of the student or the parent"

    @staticmethod
    def assert_nothing_saved(database: PostgresDatabase) -> None:
        """Assert that there are no students or parents."""
        saved = StudentSupport.saved_rows(database)
        assert saved == {table: [] for table in StudentConstants.TABLES}
