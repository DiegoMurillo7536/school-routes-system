from typing import Any


class DatabaseConstants:
    """Fixed settings for connecting to the database."""

    CONNECT_TIMEOUT_SECONDS = 2
    # Each driver accepts its own connection options, so they are kept by driver.
    CONNECT_ARGS_BY_DRIVER: dict[str, dict[str, Any]] = {
        "psycopg": {"connect_timeout": CONNECT_TIMEOUT_SECONDS},
    }


class ApiConstants:
    """Fixed settings shared by the companies, the schools and the buses."""

    TEXT_MIN_LENGTH = 1
    DATABASE_UNAVAILABLE_MESSAGE = "The service is unavailable. Try again later."


class CompanyConstants:
    """Fixed settings for companies and their administrators."""

    COMPANIES_PATH = "/api/companies"
    ID_MIN = 1
    # The largest id that a BIGINT column can hold.
    ID_MAX = 2**63 - 1
    NEWEST_COMPANIES_LIMIT = 5
    NAME_MAX_LENGTH = 100
    ADDRESS_MAX_LENGTH = 200
    ROLE_MAX_LENGTH = 100
    UNIQUE_NAME_INDEX = "uq_companies_lower_name"
    NAME_TAKEN_MESSAGE = "A company with this name is already registered."


class SchoolConstants:
    """Fixed settings for schools and their companies."""

    SCHOOLS_PATH = "/api/schools"
    NAME_MAX_LENGTH = 100
    UNIQUE_NAME_INDEX = "uq_schools_lower_name"
    UNIQUE_COMPANY_CONSTRAINT = "uq_school_company_school_id_company_id"
    # The name PostgreSQL gave to the foreign key, as the migration sets none.
    COMPANY_FOREIGN_KEY = "school_company_company_id_fkey"
    MIN_COMPANIES = 1
    REPEATED_COMPANY_MESSAGE = "A company can only be once in a school."
    NAME_TAKEN_MESSAGE = "A school with this name is already registered."
    UNKNOWN_COMPANY_MESSAGE = "One of the companies is not registered."


class BusConstants:
    """Fixed settings for buses, their conductors and their monitors."""

    # The route fills in the id of the company.
    BUSES_PATH = f"{CompanyConstants.COMPANIES_PATH}/{{company_id}}/buses"
    NEWEST_BUSES_LIMIT = 5
    PLATE_MAX_LENGTH = 10
    MODEL_MAX_LENGTH = 100
    COLORS = ("yellow", "white", "blue", "green", "orange")
    COLOR_MAX_LENGTH = 10
    NAME_MAX_LENGTH = 100
    DOCUMENT_MAX_LENGTH = 20
    PHONE_MAX_LENGTH = 20
    LICENSE_NUMBER_MAX_LENGTH = 20
    COMPANY_FOREIGN_KEY = "fk_buses_company_id"
    UNIQUE_CONDUCTOR_CONSTRAINT = "uq_buses_conductor_id"
    UNIQUE_MONITOR_CONSTRAINT = "uq_buses_monitor_id"
    UNIQUE_PLATE_INDEX = "uq_buses_plate"
    UNIQUE_CONDUCTOR_DOCUMENT_INDEX = "uq_conductors_document"
    UNIQUE_MONITOR_DOCUMENT_INDEX = "uq_monitors_document"
    UNKNOWN_COMPANY_MESSAGE = "The company is not registered."
    # The field of the request that each unique index keeps from being repeated.
    FIELD_BY_UNIQUE_INDEX = {
        UNIQUE_PLATE_INDEX: "plate",
        UNIQUE_CONDUCTOR_DOCUMENT_INDEX: "conductor.document",
        UNIQUE_MONITOR_DOCUMENT_INDEX: "monitor.document",
    }
    # They never contain the repeated value, because the answers are logged.
    TAKEN_MESSAGE_BY_FIELD = {
        "plate": "A bus with this plate is already registered.",
        "conductor.document": "A conductor with this document is already registered.",
        "monitor.document": "A monitor with this document is already registered.",
    }


class FakeBusConstants:
    """The lists and formats that the data of an invented bus is made from.

    They follow FakeBusOptions, in the constants of the demo in the frontend.
    """

    PLATE_LETTER_COUNT = 3
    PLATE_DIGIT_COUNT = 3
    MODELS = (
        "Chevrolet NKR 2022",
        "Chevrolet NPR 2019",
        "Hino FC 2020",
        "Hino Dutro 2023",
        "Mercedes-Benz LO 916 2021",
        "Volkswagen 9.160 2018",
        "Nissan Urvan 2024",
        "Renault Master 2022",
    )
    # First and last names have 9 characters at most, so the drawing of the bus
    # shows any pair of them whole.
    FIRST_NAMES = (
        "Adriana",
        "Andrés",
        "Camila",
        "Germán",
        "Julián",
        "Lucía",
        "Mateo",
        "Mónica",
        "Nicolás",
        "Sebastián",
        "Sofía",
        "Valentina",
    )
    LAST_NAMES = (
        "Cárdenas",
        "Gómez",
        "Herrera",
        "Martínez",
        "Molina",
        "Muñoz",
        "Ospina",
        "Peña",
        "Quintero",
        "Ramírez",
        "Rodríguez",
        "Vélez",
    )
    # No real Colombian document of 10 digits starts with 99, so an invented one
    # belongs to nobody.
    DOCUMENT_PREFIX = "99"
    DOCUMENT_DIGIT_COUNT = 8
    # With the invented 555.
    PHONE_PREFIX = "300 555 "
    PHONE_DIGIT_COUNT = 4
    LICENSE_PREFIX = "LC-"
    LICENSE_DIGIT_COUNT = 6
    # The most buses invented for a company while their data is already taken.
    MAX_ATTEMPTS = 5
    ALL_TAKEN_MESSAGE = "The data of every invented bus was already taken."


class RequestLoggingConstants:
    """Fixed settings for logging every request and its response."""

    # The parent of every logger in this package.
    APP_LOGGER_NAME = "app"
    LINE_FORMAT = "%(asctime)s %(levelname)s %(message)s"
    # They can contain personal data. A 422 answer repeats rejected values in "input".
    HIDDEN_KEYS = frozenset({"administrator", "conductor", "monitor", "input"})
    HIDDEN = "***"
    NO_BODY = "-"
    NOT_JSON = "<not JSON>"
    BODY_MAX_LENGTH = 2000
    CUT_MARK = "…"
