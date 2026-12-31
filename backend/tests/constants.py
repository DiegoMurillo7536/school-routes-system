from pathlib import Path


class MigrationConstants:
    """Fixed settings for migrating a test database."""

    BACKEND_DIR = Path(__file__).resolve().parents[1]
    MIGRATION_TIMEOUT_SECONDS = 30
    LAST_REVISION = "head"
    # The last revision before the one that gives a bus to the companies.
    REVISION_WITHOUT_FAKE_BUSES = "b8d3f62a90c5"
    # The last revision before the one that gives the students a seat in a bus.
    REVISION_WITHOUT_STUDENT_BUSES = "e6b1804a9d37"
    COMPANY_WITH_BUS = "El Buen Camino"
    # Enough companies to notice invented data that repeats.
    COMPANIES_WITHOUT_BUSES = tuple(f"Rutas del Valle {n}" for n in range(1, 31))


class PostgresConstants:
    """Fixed settings for the throwaway PostgreSQL that the tests start."""

    REPO_ROOT = Path(__file__).resolve().parents[2]
    COMPOSE_FILE = REPO_ROOT / "compose.yaml"
    ENV_EXAMPLE_FILE = REPO_ROOT / ".env.example"
    COMPOSE_SERVICE = "db"
    NAME_PREFIX = "school-route-tests-"
    HOST = "127.0.0.1"
    CONTAINER_PORT = 5432
    USER = "tests"
    PASSWORD = "throwaway"
    ADMIN_DATABASE = "postgres"
    # The database that PostgreSQL copies when no other template is given.
    EMPTY_TEMPLATE = "template1"
    # The postgres:18 image keeps its data in a folder below this one.
    DATA_FOLDER = "/var/lib/postgresql"
    # Unsafe for real data, but nothing here has to survive a crash.
    FAST_SETTINGS = ("fsync=off", "synchronous_commit=off", "full_page_writes=off")
    # The first run may have to download the image.
    RUN_TIMEOUT_SECONDS = 300
    COMMAND_TIMEOUT_SECONDS = 30
    READY_TIMEOUT_SECONDS = 60
    CONNECT_TIMEOUT_SECONDS = 2
    POLL_INTERVAL_SECONDS = 0.1
    # psycopg raises an OperationalError for this code, disk_full.
    DISK_FULL_CODE = "53100"
    DISK_FULL_MESSAGE = "could not extend file: No space left on device"
    # Runs before each insert, so the statement fails on a working connection.
    FAIL_INSERTS_SCRIPT = """
        CREATE FUNCTION fail_insert() RETURNS trigger LANGUAGE plpgsql AS $$
        BEGIN
            RAISE EXCEPTION USING ERRCODE = {code}, MESSAGE = {message};
        END
        $$;
        CREATE TRIGGER fail_insert BEFORE INSERT ON {table}
        FOR EACH ROW EXECUTE FUNCTION fail_insert();
    """
    # Whether a session of the current database waits for another one to finish.
    LOCK_WAIT_QUERY = """
        SELECT EXISTS (
            SELECT FROM pg_stat_activity
            WHERE datname = current_database() AND wait_event_type = 'Lock'
        ) AS waiting
    """
    DOCKER_REQUIRED_MESSAGE = (
        "Could not start PostgreSQL for the tests. They need Docker: check that it "
        "is installed and running."
    )


class ApiConstants:
    """Fixed settings shared by the tests of the companies and the schools."""

    BASE_URL = "http://testserver"
    OUTER_SPACES = "   "
    # The whole answer, so it cannot also contain connection details.
    UNAVAILABLE_ANSWER = {"detail": "The service is unavailable. Try again later."}


class CompanyConstants:
    """Fixed settings for testing the companies API."""

    COMPANIES_PATH = "/api/companies"
    WITH_BUSES_QUERY = {"with_buses": "true"}
    COMPANIES_TABLE = "companies"
    ADMINISTRATORS_TABLE = "administrators"
    COMPANY = {"name": "Rutas del Valle", "address": "Calle 45 # 12-30"}
    ADMINISTRATOR = {"name": "Laura Gómez", "role": "Coordinadora"}
    OTHER_ADDRESS = "Carrera 7 # 80-15"
    OTHER_ADMINISTRATOR = {"name": "Andrés Pardo", "role": "Gerente"}
    # The same name as COMPANY once capitals and outer spaces are ignored.
    REPEATED_NAMES = ("Rutas del Valle", "rutas del valle", "  Rutas del Valle  ")
    # Outside ASCII, ignoring capitals depends on the database.
    ACCENTED_NAME = "Transporte Arcoíris"
    ACCENTED_NAME_IN_CAPITALS = "TRANSPORTE ARCOÍRIS"
    # The most characters each field accepts, by its path in the request body.
    FIELD_LIMITS = {
        "name": 100,
        "address": 200,
        "administrator.name": 100,
        "administrator.role": 100,
    }
    # In the order they are saved. No order by id or by a text matches the dates,
    # and the oldest one is neither the first nor the last.
    DATED_COMPANIES = (
        {
            "name": "Rutas del Valle",
            "address": "Calle 45 # 12-30",
            "created_at": "2026-03-04T09:00:00+00:00",
            "administrator": {"name": "Laura Gómez", "role": "Coordinadora"},
        },
        {
            "name": "Transporte Arcoíris",
            "address": "Carrera 7 # 80-15",
            "created_at": "2026-03-06T09:00:00+00:00",
            "administrator": {"name": "Andrés Pardo", "role": "Gerente"},
        },
        {
            "name": "Buses La Colina",
            "address": "Avenida 19 # 100-21",
            "created_at": "2026-03-01T09:00:00+00:00",
            "administrator": {"name": "Marta Ruiz", "role": "Directora"},
        },
        {
            "name": "Escolares del Norte",
            "address": "Calle 170 # 9-50",
            "created_at": "2026-03-03T09:00:00+00:00",
            "administrator": {"name": "Julián Torres", "role": "Supervisor"},
        },
        {
            "name": "Viajes El Faro",
            "address": "Diagonal 61 # 22-14",
            "created_at": "2026-03-05T09:00:00+00:00",
            "administrator": {"name": "Carolina Mejía", "role": "Jefa de rutas"},
        },
        {
            "name": "Andina Escolar",
            "address": "Transversal 3 # 51-08",
            "created_at": "2026-03-02T09:00:00+00:00",
            "administrator": {"name": "Felipe Rojas", "role": "Asistente"},
        },
    )
    # The 5 newest of DATED_COMPANIES, newest first.
    NEWEST_NAMES = (
        "Transporte Arcoíris",
        "Viajes El Faro",
        "Rutas del Valle",
        "Escolares del Norte",
        "Andina Escolar",
    )
    # Newer than all of DATED_COMPANIES.
    COMPANY_WITHOUT_BUSES = {
        "name": "Expreso Las Palmas",
        "address": "Calle 80 # 68-32",
        "created_at": "2026-03-07T09:00:00+00:00",
        "administrator": {"name": "Diana Castro", "role": "Administradora"},
    }


class SchoolConstants:
    """Fixed settings for testing the schools API."""

    SCHOOLS_PATH = "/api/schools"
    SCHOOLS_TABLE = "schools"
    SCHOOL_COMPANY_TABLE = "school_company"
    NAME = "Colegio Mar Azul"
    # The same name as NAME once capitals and outer spaces are ignored.
    REPEATED_NAME = "  colegio mar azul  "
    COMPANY_NAMES = ("Rutas del Valle", "Buses La Colina", "El Buen Camino")
    # The first company registered in an empty database, and one never registered.
    REGISTERED_COMPANY_ID = 1
    UNKNOWN_COMPANY_ID = 999
    # One more than the largest id that a BIGINT column can hold.
    TOO_BIG_COMPANY_ID = 2**63
    # The most characters the name of a school accepts.
    NAME_LIMIT = 100
    # In lower case. Any of them in an answer would reveal the database.
    DATABASE_DETAILS = (
        "psycopg",
        "sqlalchemy",
        "insert into",
        "violates",
        "foreign key",
        "constraint",
        "school_company",
    )


class BusConstants:
    """Fixed settings for testing the buses API."""

    # Filled in with the id of the company.
    BUSES_PATH = "/api/companies/{company_id}/buses"
    BUSES_TABLE = "buses"
    CONDUCTORS_TABLE = "conductors"
    MONITORS_TABLE = "monitors"
    TABLES = (BUSES_TABLE, CONDUCTORS_TABLE, MONITORS_TABLE)
    BUS = {"plate": "TRY 215", "model": "Hino FC 2021", "color": "blue"}
    CONDUCTOR = {
        "name": "Óscar Beltrán",
        "document": "1020555027",
        "phone": "300 555 0163",
        "license_number": "LC-318240",
    }
    MONITOR = {
        "name": "Paula Nieto",
        "document": "1020555031",
        "phone": "300 555 0178",
    }
    # Another bus, with no value in common with the first one.
    OTHER_BUS = {"plate": "QWE 481", "model": "Chevrolet NKR 2022", "color": "green"}
    OTHER_CONDUCTOR = {
        "name": "Hernán Salcedo",
        "document": "1020555044",
        "phone": "300 555 0191",
        "license_number": "LC-774102",
    }
    OTHER_MONITOR = {
        "name": "Lucía Ferrer",
        "document": "1020555058",
        "phone": "300 555 0126",
    }
    # What makes a third bus of the other one: only the values that cannot repeat.
    THIRD_BUS_VALUES = {
        "plate": "BUS 907",
        "conductor.document": "1020555063",
        "monitor.document": "1020555079",
    }
    # The values that two buses cannot share, by their path in the request body.
    UNIQUE_FIELDS = tuple(THIRD_BUS_VALUES)
    # More tries to invent a bus than any reasonable limit of the app.
    ENDLESS_ATTEMPTS = 100
    # The most buses of a company that the API lists.
    LISTED_BUSES = 5
    # The data of the crew that is never answered or logged.
    PRIVATE_FIELDS = ("document", "phone", "license_number")
    # The plate of BUS, also once capitals and spaces are ignored.
    REPEATED_PLATES = ("TRY 215", "try215", "  Try 215  ")
    PLATE_TAKEN_ANSWER = {
        "detail": {
            "field": "plate",
            "message": "A bus with this plate is already registered.",
        }
    }
    # The answer to each repeated document, by its path in the request body.
    DOCUMENT_TAKEN_ANSWERS = {
        "conductor.document": {
            "detail": {
                "field": "conductor.document",
                "message": "A conductor with this document is already registered.",
            }
        },
        "monitor.document": {
            "detail": {
                "field": "monitor.document",
                "message": "A monitor with this document is already registered.",
            }
        },
    }
    # The most characters each text accepts, by its path in the request body.
    FIELD_LIMITS = {
        "plate": 10,
        "model": 100,
        "conductor.name": 100,
        "conductor.document": 20,
        "conductor.phone": 20,
        "conductor.license_number": 20,
        "monitor.name": 100,
        "monitor.document": 20,
        "monitor.phone": 20,
    }
    COLORS = ("yellow", "white", "blue", "green", "orange")
    UNKNOWN_COLOR = "purple"
    COLOR_IN_CAPITALS = "BLUE"
    UNKNOWN_COMPANY_ANSWER = {"detail": "The company is not registered."}


class StudentConstants:
    """Fixed settings for testing the students API."""

    # Filled in with the id of the school.
    STUDENTS_PATH = "/api/schools/{school_id}/students"
    STUDENTS_TABLE = "students"
    PARENTS_TABLE = "parents"
    TABLES = (STUDENTS_TABLE, PARENTS_TABLE)
    SCHOOL_NAMES = ("Colegio Mar Azul", "Colegio Los Cerezos")
    UNKNOWN_SCHOOL_ID = 999
    STUDENT = {
        "name": "Sara Molina",
        "document": "9912345678",
        "course": "4.º B",
        "shift": "morning",
    }
    PARENT = {
        "name": "Lucía Molina",
        "phone": "300 555 0142",
        "document": "9987654321",
    }
    # The brother of STUDENT, with the document of PARENT and other data for it.
    SIBLING = {
        "name": "Mateo Molina",
        "document": "9923456789",
        "course": "2.º A",
        "shift": "afternoon",
    }
    PARENT_TYPED_AGAIN = {
        "name": "Lucía Molina Rojas",
        "phone": "300 555 0199",
        "document": PARENT["document"],
    }
    # The most characters each text accepts, by its path in the request body.
    FIELD_LIMITS = {
        "student.name": 100,
        "student.document": 20,
        "student.course": 20,
        "parent.name": 100,
        "parent.phone": 20,
        "parent.document": 20,
    }
    SHIFTS = ("morning", "afternoon", "full_day")
    UNKNOWN_SHIFT = "night"
    SHIFT_IN_CAPITALS = "Morning"
    # Another student with the document of STUDENT, and a parent not saved yet.
    REPEATED_STUDENT = {
        "name": "Valentina Gómez",
        "document": STUDENT["document"],
        "course": "6.º C",
        "shift": "full_day",
    }
    OTHER_PARENT = {
        "name": "Camila Gómez",
        "phone": "300 555 0157",
        "document": "9976543210",
    }
    DOCUMENT_TAKEN_ANSWER = {
        "detail": {
            "field": "student.document",
            "message": "A student with this document is already registered.",
        }
    }
    # Enough for a save to finish or to start waiting for another one.
    SAVING_TIMEOUT_SECONDS = 15
    UNKNOWN_SCHOOL_ANSWER = {"detail": "The school is not registered."}


class SchoolChoiceConstants:
    """Fixed settings for testing the choice of a school and of its companies."""

    # Filled in with the id of the school.
    COMPANIES_PATH = "/api/schools/{school_id}/companies"
    # In the order they are saved. No order by id or by name matches the dates,
    # and two have the same date, so the one saved last goes first.
    DATED_SCHOOLS = (
        {"name": "Colegio Mar Azul", "created_at": "2026-03-04T09:00:00+00:00"},
        {"name": "Colegio Los Cerezos", "created_at": "2026-03-06T09:00:00+00:00"},
        {"name": "Colegio El Roble", "created_at": "2026-03-01T09:00:00+00:00"},
        {"name": "Colegio San Telmo", "created_at": "2026-03-03T09:00:00+00:00"},
        {"name": "Colegio La Cumbre", "created_at": "2026-03-06T09:00:00+00:00"},
        {"name": "Colegio Nuevo Día", "created_at": "2026-03-02T09:00:00+00:00"},
    )
    # Saved in the same order of dates as DATED_SCHOOLS.
    DATED_STUDENTS = (
        {
            "student": {
                "name": "Emilia Duarte",
                "document": "8810000001",
                "course": "1.º A",
                "shift": "morning",
            },
            "parent": {
                "name": "Rosa Duarte",
                "phone": "300 555 0201",
                "document": "8820000001",
            },
            "created_at": "2026-04-04T09:00:00+00:00",
        },
        {
            "student": {
                "name": "Tomás Arango",
                "document": "8810000002",
                "course": "2.º B",
                "shift": "afternoon",
            },
            "parent": {
                "name": "Iván Arango",
                "phone": "300 555 0202",
                "document": "8820000002",
            },
            "created_at": "2026-04-06T09:00:00+00:00",
        },
        {
            "student": {
                "name": "Salomé Pineda",
                "document": "8810000003",
                "course": "3.º C",
                "shift": "full_day",
            },
            "parent": {
                "name": "Olga Pineda",
                "phone": "300 555 0203",
                "document": "8820000003",
            },
            "created_at": "2026-04-01T09:00:00+00:00",
        },
        {
            "student": {
                "name": "Samuel Ibarra",
                "document": "8810000004",
                "course": "4.º A",
                "shift": "morning",
            },
            "parent": {
                "name": "Hugo Ibarra",
                "phone": "300 555 0204",
                "document": "8820000004",
            },
            "created_at": "2026-04-03T09:00:00+00:00",
        },
        {
            "student": {
                "name": "Antonia Lozano",
                "document": "8810000005",
                "course": "5.º B",
                "shift": "afternoon",
            },
            "parent": {
                "name": "Nora Lozano",
                "phone": "300 555 0205",
                "document": "8820000005",
            },
            "created_at": "2026-04-06T09:00:00+00:00",
        },
        {
            "student": {
                "name": "Martín Quiroga",
                "document": "8810000006",
                "course": "6.º C",
                "shift": "full_day",
            },
            "parent": {
                "name": "Elsa Quiroga",
                "phone": "300 555 0206",
                "document": "8820000006",
            },
            "created_at": "2026-04-02T09:00:00+00:00",
        },
    )
    # The positions of the 5 newest schools or students above, newest first.
    NEWEST_POSITIONS = (4, 1, 0, 3, 5)
    # Newer than all of DATED_STUDENTS, for another school.
    OTHER_SCHOOL_STUDENT = {
        "student": {
            "name": "Gabriela Osorio",
            "document": "8810000007",
            "course": "7.º A",
            "shift": "morning",
        },
        "parent": {
            "name": "Raúl Osorio",
            "phone": "300 555 0207",
            "document": "8820000007",
        },
        "created_at": "2026-04-07T09:00:00+00:00",
    }


class CompanyStudentConstants:
    """Fixed settings for testing the students that a company registers."""

    # Filled in with the id of the company.
    STUDENTS_PATH = "/api/companies/{company_id}/students"
    SCHOOLS_PATH = "/api/companies/{company_id}/schools"
    # An id that no company, school or bus has.
    UNKNOWN_ID = 999
    # One more than the largest id that a BIGINT column can hold.
    TOO_BIG_ID = 2**63
    # Newer than all the students of SchoolChoiceConstants.
    UNSEATED_CREATED_AT = "2026-04-08T09:00:00+00:00"
    # Newer than all of DATED_SCHOOLS, for another company.
    OTHER_COMPANY_SCHOOL = {
        "name": "Colegio Los Nogales",
        "created_at": "2026-03-07T09:00:00+00:00",
    }
    SCHOOL_REJECTED_ANSWER = {
        "detail": {
            "field": "school",
            "message": "The school does not work with this company.",
        }
    }
    BUS_REJECTED_ANSWER = {
        "detail": {
            "field": "bus",
            "message": "The bus does not belong to this company.",
        }
    }


class ComposeDatabaseConstants:
    """Fixed settings for reading PostgreSQL inside the db container."""

    # The container's shell fills in the credentials, and $1 is the query.
    PSQL_SCRIPT = (
        "psql --no-psqlrc --tuples-only --no-align "
        '--username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --command "$1"'
    )
    ROWS_AS_JSON_QUERY = (
        "SELECT coalesce(json_agg(saved), '[]'::json) FROM {table} AS saved"
    )


class RequestLoggingConstants:
    """Fixed settings for testing the log records of every request."""

    LOGGER_NAME = "app.request_logging"
    HEALTH_PATH = "/health"
    # One line per message. The status and the duration are only in responses.
    MESSAGE_PATTERN = (
        r"(?:(?P<request>Request) (?P<request_target>[A-Z]+ \S+)"
        r"|(?P<response>Response) (?P<response_target>[A-Z]+ \S+)"
        r" status=(?P<status>\d+) duration_ms=\d+(?:\.\d+)?)"
        r" body=(?P<body>.*)"
    )
    REGISTRATION_FAILED_MESSAGE = "Could not register a company"
    HIDDEN = "***"
    NO_BODY = "-"
    NOT_JSON = "<not JSON>"
    MALFORMED_BODY = "{Laura Gómez"
    JSON_HEADERS = {"Content-Type": "application/json"}
    # Longer than the 100 characters that an administrator's name accepts.
    LONG_ADMINISTRATOR_NAME = "Laura" * 21
    SERVED_APP = "app.asgi:app"
    SERVE_ONE_REQUEST_MODULE = "tests.serve_one_request"
    SERVE_TIMEOUT_SECONDS = 30
