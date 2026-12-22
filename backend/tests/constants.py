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
