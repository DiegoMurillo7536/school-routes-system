import string
from typing import Any


class DatabaseConstants:
    """Fixed settings for connecting to the database."""

    CONNECT_TIMEOUT_SECONDS = 2
    # Each driver accepts its own connection options, so they are kept by driver.
    CONNECT_ARGS_BY_DRIVER: dict[str, dict[str, Any]] = {
        "psycopg": {"connect_timeout": CONNECT_TIMEOUT_SECONDS},
    }


class ApiConstants:
    """Fixed settings shared by every resource of the API."""

    ID_MIN = 1
    # The largest id that a BIGINT column can hold.
    ID_MAX = 2**63 - 1
    TEXT_MIN_LENGTH = 1
    DATABASE_UNAVAILABLE_MESSAGE = "The service is unavailable. Try again later."


class CompanyConstants:
    """Fixed settings for companies and their administrators."""

    COMPANIES_PATH = "/api/companies"
    NEWEST_COMPANIES_LIMIT = 5
    NAME_MAX_LENGTH = 100
    ADDRESS_MAX_LENGTH = 200
    ROLE_MAX_LENGTH = 100
    UNIQUE_NAME_INDEX = "uq_companies_lower_name"
    NAME_TAKEN_MESSAGE = "A company with this name is already registered."


class SchoolConstants:
    """Fixed settings for schools and their companies."""

    SCHOOLS_PATH = "/api/schools"
    # The route fills in the id of the school.
    SCHOOL_COMPANIES_PATH = f"{SCHOOLS_PATH}/{{school_id}}/companies"
    # The route fills in the id of the company.
    COMPANY_SCHOOLS_PATH = f"{CompanyConstants.COMPANIES_PATH}/{{company_id}}/schools"
    NEWEST_SCHOOLS_LIMIT = 5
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


class StudentConstants:
    """Fixed settings for students and their parents."""

    # The route fills in the id of the school.
    STUDENTS_PATH = f"{SchoolConstants.SCHOOLS_PATH}/{{school_id}}/students"
    # The route fills in the id of the company.
    COMPANY_STUDENTS_PATH = f"{CompanyConstants.COMPANIES_PATH}/{{company_id}}/students"
    NEWEST_STUDENTS_LIMIT = 5
    NAME_MAX_LENGTH = 100
    DOCUMENT_MAX_LENGTH = 20
    COURSE_MAX_LENGTH = 20
    SHIFTS = ("morning", "afternoon", "full_day")
    SHIFT_MAX_LENGTH = 10
    PHONE_MAX_LENGTH = 20
    SCHOOL_FOREIGN_KEY = "fk_students_school_id"
    BUS_FOREIGN_KEY = "fk_students_bus_id"
    BUS_INDEX = "ix_students_bus_id"
    UNIQUE_PARENT_DOCUMENT_INDEX = "uq_parents_document"
    UNIQUE_DOCUMENT_INDEX = "uq_students_document"
    # The field of the request with the document of the student.
    DOCUMENT_FIELD = "student.document"
    # It never contains the document, because the answers are logged.
    DOCUMENT_TAKEN_MESSAGE = "A student with this document is already registered."
    UNKNOWN_SCHOOL_MESSAGE = "The school is not registered."
    # The choices of a company that can be rejected when it registers a student.
    SCHOOL_FIELD = "school"
    BUS_FIELD = "bus"
    REJECTED_MESSAGE_BY_FIELD = {
        SCHOOL_FIELD: "The school does not work with this company.",
        BUS_FIELD: "The bus does not belong to this company.",
    }


class FakeBusConstants:
    """The models and formats that the data of an invented bus is made from.

    They follow FakeBusOptions and FakePersonOptions, in the constants of the demo in
    the frontend. The names come from Faker instead. About 1 in 1,000 is too long for
    the drawing of the bus to show it whole, so the drawing shortens it.
    """

    # The language and the country of the names.
    LOCALE = "es_CO"
    # In the formats, Faker replaces each "?" with a letter and each "#" with a digit.
    PLATE_FORMAT = "??? ###"
    PLATE_LETTERS = string.ascii_uppercase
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
    # No real Colombian document of 10 digits starts with 99, so an invented one
    # belongs to nobody.
    DOCUMENT_FORMAT = "99########"
    # With the invented 555.
    PHONE_FORMAT = "300 555 ####"
    LICENSE_NUMBER_FORMAT = "LC-######"
    # The most buses invented for a company while their data is already taken.
    MAX_ATTEMPTS = 5
    ALL_TAKEN_MESSAGE = "The data of every invented bus was already taken."


class RequestLoggingConstants:
    """Fixed settings for logging every request and its response."""

    # The parent of every logger in this package.
    APP_LOGGER_NAME = "app"
    LINE_FORMAT = "%(asctime)s %(levelname)s %(message)s"
    # They can contain personal data. A 422 answer repeats rejected values in "input".
    HIDDEN_KEYS = frozenset(
        {"administrator", "conductor", "monitor", "student", "parent", "input"}
    )
    HIDDEN = "***"
    NO_BODY = "-"
    NOT_JSON = "<not JSON>"
    BODY_MAX_LENGTH = 2000
    CUT_MARK = "…"
