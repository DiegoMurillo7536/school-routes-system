from pathlib import Path


class MakeConstants:
    """Fixed settings for running make in tests with stand-in commands."""

    REPO_ROOT = Path(__file__).resolve().parents[2]
    RECURSION_GUARD = "S7_INSIDE_MAKE_TEST"
    INHERITED_VARIABLES = (
        "MAKEFLAGS",
        "MFLAGS",
        "MAKELEVEL",
        "MAKEOVERRIDES",
        "BACKEND_TEST",
        "FRONTEND_TEST",
        "BACKEND_LINT",
        "FRONTEND_LINT",
        "FRONTEND_TYPE_CHECK",
    )


class ProtectMainConstants:
    """Fixed settings for testing the make protect-main command."""

    REPO_ROOT = MakeConstants.REPO_ROOT
    RULESET_DEFINITION = REPO_ROOT / ".github/rulesets/main.json"
    MAKE_TIMEOUT_SECONDS = 60
