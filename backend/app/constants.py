from typing import Any


class DatabaseConstants:
    """Fixed settings for connecting to the database."""

    CONNECT_TIMEOUT_SECONDS = 2
    # Each driver accepts its own connection options, so they are kept by driver.
    CONNECT_ARGS_BY_DRIVER: dict[str, dict[str, Any]] = {
        "psycopg": {"connect_timeout": CONNECT_TIMEOUT_SECONDS},
    }


class CompanyConstants:
    """Fixed settings for companies and their administrators."""

    COMPANIES_PATH = "/api/companies"
    TEXT_MIN_LENGTH = 1
    NAME_MAX_LENGTH = 100
    ADDRESS_MAX_LENGTH = 200
    ROLE_MAX_LENGTH = 100
    UNIQUE_NAME_INDEX = "uq_companies_lower_name"
    NAME_TAKEN_MESSAGE = "A company with this name is already registered."
    DATABASE_UNAVAILABLE_MESSAGE = "The service is unavailable. Try again later."
