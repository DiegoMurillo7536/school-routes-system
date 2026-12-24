import json
import os
import shlex
import subprocess
import sys
from pathlib import Path
from typing import Any

from tests.constants import SecurityReportConstants


class FakeRepository:
    """A GitHub repository that is only reachable through a gh stand-in."""

    def __init__(
        self,
        directory: Path,
        alerts: list[dict[str, Any]] | None = None,
        broken_command: str | None = None,
    ) -> None:
        """Install the stand-in in directory, with the alerts that main has.

        broken_command, such as "issue list", always fails.
        """
        self.directory = directory
        directory.mkdir()
        self._save(
            {
                "repository": SecurityReportConstants.REPOSITORY,
                "alerts": alerts or [],
                "issues": [],
                "broken_command": broken_command,
            }
        )
        command = [
            sys.executable,
            str(SecurityReportConstants.ISSUES_STAND_IN),
            str(directory),
        ]
        executable = directory / "gh"
        executable.write_text(f'#!/bin/sh\nexec {shlex.join(command)} "$@"\n')
        executable.chmod(0o755)

    def _load(self) -> dict[str, Any]:
        """Return the current state of the repository."""
        return json.loads((self.directory / "state.json").read_text())

    def _save(self, state: dict[str, Any]) -> None:
        """Replace the state of the repository."""
        (self.directory / "state.json").write_text(json.dumps(state))

    def issues(self) -> list[dict[str, Any]]:
        """Return every issue with its comments, the oldest first."""
        return self._load()["issues"]

    def add_issue(self, title: str) -> None:
        """Open an issue that somebody wrote by hand."""
        state = self._load()
        number = len(state["issues"]) + 1
        state["issues"].append(
            {
                "number": number,
                "title": title,
                "body": "",
                "state": "OPEN",
                "url": f"https://github.com/{state['repository']}/issues/{number}",
                "comments": [],
            }
        )
        self._save(state)

    def close_issues(self) -> None:
        """Close every issue."""
        state = self._load()
        for issue in state["issues"]:
            issue["state"] = "CLOSED"
        self._save(state)

    def calls(self) -> list[str]:
        """Return the name of each gh command received so far, in order."""
        log = self.directory / "calls.jsonl"
        if not log.exists():
            return []
        return [json.loads(line) for line in log.read_text().splitlines()]

    def report(
        self, package_result: str, code_result: str, run_url: str
    ) -> subprocess.CompletedProcess[str]:
        """Run the script with the result of each security job, as the workflow does."""
        script = SecurityReportConstants.SCRIPT
        assert script.is_file(), "No script reports the security problems"
        env = {
            "PATH": f"{self.directory}{os.pathsep}{os.environ['PATH']}",
            # Even a real gh, called by its full path, could not change GitHub.
            "GH_TOKEN": "not-a-real-token",
            "GH_REPO": SecurityReportConstants.REPOSITORY,
            "RUN_URL": run_url,
            "PACKAGE_SECURITY_RESULT": package_result,
            "CODE_SECURITY_RESULT": code_result,
        }
        return subprocess.run(
            [sys.executable, str(script)],
            cwd=self.directory,
            env=env,
            stdin=subprocess.DEVNULL,
            capture_output=True,
            text=True,
            timeout=SecurityReportConstants.TIMEOUT_SECONDS,
        )


class CodeAlert:
    """Builds CodeQL alerts with the fields that GitHub's API gives."""

    @staticmethod
    def build(
        severity: str | None,
        rule: str = "py/example-rule",
        path: str = "backend/app/example.py",
        line: int = 1,
        state: str = "open",
    ) -> dict[str, Any]:
        """Return an alert on main. A severity of None means it is not about security."""
        return {
            "state": state,
            "html_url": f"{SecurityReportConstants.ALERTS_URL}/7",
            "rule": {
                "id": rule,
                "description": "An example problem",
                "severity": "warning",
                "security_severity_level": severity,
            },
            "tool": {"name": "CodeQL"},
            "most_recent_instance": {
                "ref": "refs/heads/main",
                "location": {"path": path, "start_line": line},
            },
        }

    @staticmethod
    def private_texts(alert: dict[str, Any]) -> tuple[str, ...]:
        """Return what a public issue must not say about an alert."""
        # The path also covers the path with its line.
        return (
            alert["rule"]["id"],
            alert["rule"]["description"],
            alert["most_recent_instance"]["location"]["path"],
            alert["html_url"],
        )
