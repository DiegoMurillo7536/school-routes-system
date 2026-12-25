from tests.api_support import ApiSupport
from tests.company_support import CompanySupport
from tests.constants import SchoolConstants
from tests.database_support import PostgresDatabase


class SchoolSupport:
    """School data and database reads shared by the school tests."""

    @staticmethod
    def register_companies() -> list[int]:
        """Register COMPANY_NAMES through the API and return their ids in order."""
        ids = []
        for name in SchoolConstants.COMPANY_NAMES:
            response = ApiSupport.register(CompanySupport.other_registration(name))
            assert response.status_code == 201, response.text
            ids.append(response.json()["id"])
        return ids

    @staticmethod
    def saved_links(database: PostgresDatabase) -> list[tuple[int, int]]:
        """Return the school id and company id of every saved link, sorted."""
        return sorted(
            (row["school_id"], row["company_id"])
            for row in database.rows(SchoolConstants.SCHOOL_COMPANY_TABLE)
        )
