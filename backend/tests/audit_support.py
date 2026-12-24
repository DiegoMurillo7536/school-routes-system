import json
import os
import shlex
import subprocess
import sys
from pathlib import Path

from tests.constants import SecurityChecksConstants


class FakeAudits:
    """Stand-ins for the programs that make audit runs, with chosen findings."""

    def __init__(
        self, directory: Path, npm_severity: str | None, pip_audit_finds: bool
    ) -> None:
        """Install the stand-ins in directory, with what each audit finds."""
        self.directory = directory
        directory.mkdir()
        findings = {"npm": npm_severity, "pip-audit": pip_audit_finds}
        (directory / "findings.json").write_text(json.dumps(findings))
        for tool in SecurityChecksConstants.AUDIT_TOOLS:
            command = [
                sys.executable,
                str(SecurityChecksConstants.AUDIT_STAND_IN),
                tool,
                str(directory),
            ]
            executable = directory / tool
            executable.write_text(f'#!/bin/sh\nexec {shlex.join(command)} "$@"\n')
            executable.chmod(0o755)

    def run_make_audit(self) -> subprocess.CompletedProcess[str]:
        """Run make audit at the repo root with the stand-ins."""
        # This also runs under the real "make test", so the outer make's
        # variables must not leak in.
        env = {
            name: value
            for name, value in os.environ.items()
            if not name.startswith(("MAKE", "MFLAGS"))
        }
        env["PATH"] = f"{self.directory}{os.pathsep}{env['PATH']}"
        # The real one is in backend/.venv, so the PATH alone cannot replace it.
        env["PIP_AUDIT"] = shlex.quote(str(self.directory / "pip-audit"))
        # Even a real audit, called by its full path, could not use the network.
        env.update(SecurityChecksConstants.NO_NETWORK)
        return subprocess.run(
            ["make", "audit"],
            cwd=SecurityChecksConstants.REPO_ROOT,
            env=env,
            stdin=subprocess.DEVNULL,
            capture_output=True,
            text=True,
            timeout=SecurityChecksConstants.MAKE_TIMEOUT_SECONDS,
        )

    def completed(self) -> set[str]:
        """Return the audits that ran to the end, with or without findings."""
        log = self.directory / "calls.jsonl"
        if not log.exists():
            return set()
        calls = {json.loads(line) for line in log.read_text().splitlines()}
        return calls & {"npm", "pip-audit"}
