from typing import Any

from tests.api_support import ApiSupport
from tests.constants import StudentConstants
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
    def assert_nothing_saved(database: PostgresDatabase) -> None:
        """Assert that there are no students or parents."""
        saved = {table: database.rows(table) for table in StudentConstants.TABLES}
        assert saved == {table: [] for table in StudentConstants.TABLES}
