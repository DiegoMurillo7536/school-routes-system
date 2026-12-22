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
