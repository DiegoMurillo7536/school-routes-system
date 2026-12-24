import os
import subprocess
from pathlib import Path

from tests.constants import MakeConstants


class MakeCommand:
    """Runs the real Makefile with stand-ins for the programs that it calls."""

    @staticmethod
    def run(
        target: str, stand_ins: Path, variables: dict[str, str]
    ) -> subprocess.CompletedProcess[str]:
        """Run a target at the repo root, with the programs in stand_ins first.

        variables are added to the environment of the command.
        """
        # The tests also run under the real "make test", so the outer make's
        # variables must not leak in.
        env = {
            name: value
            for name, value in os.environ.items()
            if not name.startswith(("MAKE", "MFLAGS"))
        }
        env["PATH"] = f"{stand_ins}{os.pathsep}{env['PATH']}"
        env.update(variables)
        return subprocess.run(
            ["make", target],
            cwd=MakeConstants.REPO_ROOT,
            env=env,
            stdin=subprocess.DEVNULL,
            capture_output=True,
            text=True,
            timeout=MakeConstants.TIMEOUT_SECONDS,
        )
