from pathlib import Path


class RepositoryConstants:
    """The folders of the repository that the tests read."""

    TESTS = Path(__file__).resolve().parent
    BACKEND = TESTS.parent
    ROOT = BACKEND.parent
    GITHUB = ROOT / ".github"
    WORKFLOWS = GITHUB / "workflows"
    SCRIPTS = GITHUB / "scripts"


class MakeConstants:
    """Fixed settings for running the Makefile in tests."""

    REPO_ROOT = RepositoryConstants.ROOT
    TIMEOUT_SECONDS = 60


class ProtectMainConstants:
    """Fixed settings for testing the make protect-main command."""

    RULESET_DEFINITION = RepositoryConstants.GITHUB / "rulesets/main.json"


class MigrationConstants:
    """Fixed settings for migrating a test database."""

    BACKEND_DIR = RepositoryConstants.BACKEND
    MIGRATION_TIMEOUT_SECONDS = 30


class PostgresConstants:
    """Fixed settings for the throwaway PostgreSQL that the tests start."""

    COMPOSE_FILE = RepositoryConstants.ROOT / "compose.yaml"
    ENV_EXAMPLE_FILE = RepositoryConstants.ROOT / ".env.example"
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
    # The whole answer, so it cannot also contain connection details.
    UNAVAILABLE_ANSWER = {"detail": "The service is unavailable. Try again later."}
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


class SecurityChecksConstants:
    """Fixed settings for testing how the repository is kept secure."""

    BACKEND_PROJECT = RepositoryConstants.BACKEND / "pyproject.toml"
    BACKEND_LOCK = RepositoryConstants.BACKEND / "uv.lock"
    BACKEND_DOCKERFILE = RepositoryConstants.BACKEND / "Dockerfile"
    CHECKS_WORKFLOW = RepositoryConstants.WORKFLOWS / "checks.yml"
    SECURITY_WORKFLOW = RepositoryConstants.WORKFLOWS / "security.yml"
    RULESET_DEFINITION = ProtectMainConstants.RULESET_DEFINITION
    # A job with a step in this folder needs the backend's packages.
    BACKEND_FOLDER = "backend"
    # Both read uv.lock, to install it or to write it as a list for pip.
    LOCK_COMMAND_PATTERN = r"\buv (?:sync|export)\b"
    # The version in pyproject.toml, or the project itself, instead of uv.lock.
    UNLOCKED_INSTALL_PATTERN = r"\bpip install\b.*\s(?:\S*pyproject\.toml|\.)(?=\s|$)"
    AUDIT_STAND_IN = RepositoryConstants.TESTS / "audit_stand_in.py"
    AUDIT_TOOLS = ("npm", "uv", "pip-audit")
    # Nothing listens on this port, so every request through the proxy fails.
    CLOSED_PROXY = "http://127.0.0.1:9"
    NO_NETWORK = {
        "HTTP_PROXY": CLOSED_PROXY,
        "HTTPS_PROXY": CLOSED_PROXY,
        "http_proxy": CLOSED_PROXY,
        "https_proxy": CLOSED_PROXY,
        "NO_PROXY": "",
        "no_proxy": "",
    }
    PACKAGE_CHECK = "Package security"
    AUDIT_COMMAND = "make audit"
    # GitHub Actions, the only app whose result counts for a required check.
    ACTIONS_INTEGRATION_ID = 15368
    CODE_CHECK = "Code security"
    CODEQL_INIT = "github/codeql-action/init"
    CODEQL_ANALYZE = "github/codeql-action/analyze"
    CODEQL_LANGUAGES = {"actions", "javascript-typescript", "python"}
    COMMIT_PATTERN = r"[0-9a-f]{40}"
    # Each severity is the lowest one that blocks a pull request.
    CODEQL_RULE = {
        "tool": "CodeQL",
        "security_alerts_threshold": "high_or_higher",
        "alerts_threshold": "errors",
    }


class SecurityReportConstants:
    """Fixed settings for testing how the weekly check reports its problems."""

    SCRIPT_PATH = ".github/scripts/report_security_problems.py"
    SCRIPT = RepositoryConstants.ROOT / SCRIPT_PATH
    ISSUES_STAND_IN = RepositoryConstants.TESTS / "issues_stand_in.py"
    TIMEOUT_SECONDS = 30
    REPOSITORY = "example-owner/example-repo"
    RUN_URL = f"https://github.com/{REPOSITORY}/actions/runs/1001"
    NEXT_RUN_URL = f"https://github.com/{REPOSITORY}/actions/runs/1002"
    # GitHub shows this page only to people who can write to the repository.
    ALERTS_URL = f"https://github.com/{REPOSITORY}/security/code-scanning"
    # No other number in an issue is the same, so finding it means a leak.
    ALERT_LINE = 4173
    # More alerts than GitHub gives in its largest page, which has 100.
    MORE_THAN_ONE_PAGE = 101
    # Five fields: any minute and hour, every Monday.
    MONDAY_PATTERN = r"\d+ \d+ \* \* (?:1|MON)"
    WEEKLY_EVENTS = {"schedule", "workflow_dispatch"}
    CHANGE_EVENTS = {"pull_request", "push"}
    CHECKOUT = "actions/checkout"


class PackageUpdatesConstants:
    """Fixed settings for testing how the updates of the packages arrive."""

    DEPENDABOT = RepositoryConstants.GITHUB / "dependabot.yml"
    # Each ecosystem of Dependabot, with the folder of its packages.
    UPDATED_PACKAGES = [
        ("github-actions", "/"),
        ("npm", "/frontend"),
        ("uv", "/backend"),
    ]
    # A token needs one of these to merge or approve a pull request.
    MERGE_SCOPES = ("contents", "pull-requests")
    # The commands, actions and API calls that merge or approve a pull request.
    MERGE_PATTERN = (
        r"(?i)gh pr merge|gh pr review\b.*\s-a\b|\bapprove\b|auto-?merge"
        r"|merge_?pull_?request|pulls\.merge|pulls/\S+/merge"
    )
