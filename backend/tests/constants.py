from pathlib import Path


class ProtectMainConstants:
    """Fixed settings for testing the make protect-main command."""

    REPO_ROOT = Path(__file__).resolve().parents[2]
    RULESET_DEFINITION = REPO_ROOT / ".github/rulesets/main.json"
    MAKE_TIMEOUT_SECONDS = 60


class MigrationConstants:
    """Fixed settings for migrating a test database."""

    BACKEND_DIR = Path(__file__).resolve().parents[1]
    MIGRATION_TIMEOUT_SECONDS = 30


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
    DOCKER_REQUIRED_MESSAGE = (
        "Could not start PostgreSQL for the tests. They need Docker: check that it "
        "is installed and running."
    )


class CompanyConstants:
    """Fixed settings for testing the companies API."""

    BASE_URL = "http://testserver"
    COMPANIES_PATH = "/api/companies"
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
    OUTER_SPACES = "   "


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
