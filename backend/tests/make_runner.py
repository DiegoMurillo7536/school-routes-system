import os
import shlex
import subprocess
from pathlib import Path

from tests.constants import MakeConstants


class MakeRunner:
    """Runs make at the repo root with cheap stand-in commands."""

    @staticmethod
    def run(*arguments: str) -> subprocess.CompletedProcess[str]:
        """Run make at the repo root, isolated from any outer make's variables."""
        # These tests also run under the real "make test", so the outer make's
        # variables must not leak in. The guard stops a Makefile that ignores the
        # overrides from running pytest inside pytest forever.
        env = {
            name: value
            for name, value in os.environ.items()
            if name not in MakeConstants.INHERITED_VARIABLES
        }
        env[MakeConstants.RECURSION_GUARD] = "1"
        return subprocess.run(
            ["make", *arguments],
            cwd=MakeConstants.REPO_ROOT,
            env=env,
            capture_output=True,
            text=True,
        )

    @staticmethod
    def stand_in(marker: Path, exit_code: int) -> str:
        """Return a shell command that touches marker and exits with exit_code."""
        # The subshell keeps "exit" from ending a recipe that runs several commands.
        return f"(touch {shlex.quote(str(marker))}; exit {exit_code})"
