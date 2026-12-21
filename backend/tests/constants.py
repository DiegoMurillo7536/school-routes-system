from pathlib import Path


class ProtectMainConstants:
    """Fixed settings for testing the make protect-main command."""

    REPO_ROOT = Path(__file__).resolve().parents[2]
    RULESET_DEFINITION = REPO_ROOT / ".github/rulesets/main.json"
    MAKE_TIMEOUT_SECONDS = 60
