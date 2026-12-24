import re
from pathlib import Path
from typing import Any

import yaml

from tests.constants import SecurityChecksConstants


class WorkflowFile:
    """The triggers and jobs of a GitHub Actions workflow, read from its file."""

    def __init__(self, path: Path) -> None:
        """Read the workflow in path."""
        workflow = yaml.safe_load(path.read_text())
        # YAML 1.1, which PyYAML follows, reads the key "on" as true.
        self.triggers: dict[str, Any] = workflow[True]
        self.jobs: dict[str, dict[str, Any]] = workflow["jobs"]

    def job_ids_named(self, name: str) -> list[str]:
        """Return the ID of each job that GitHub shows with this name."""
        return [job_id for job_id, job in self.jobs.items() if job.get("name") == name]

    def run_commands(self, job_id: str) -> str:
        """Return the shell commands that the steps of a job run, in order."""
        steps = self.jobs[job_id].get("steps", [])
        return "\n".join(step["run"] for step in steps if "run" in step)

    def jobs_working_in(self, folder: str) -> list[str]:
        """Return the ID of each job that runs commands in folder."""
        return [
            job_id
            for job_id, job in self.jobs.items()
            if folder in self._working_directories(job)
        ]

    @staticmethod
    def _working_directories(job: dict[str, Any]) -> list[str | None]:
        """Return the folder set as the default of a job and in each of its steps."""
        default = job.get("defaults", {}).get("run", {})
        return [
            settings.get("working-directory")
            for settings in [default, *job.get("steps", [])]
        ]


class InstallCommands:
    """Reads how shell commands install the backend."""

    @staticmethod
    def commands(text: str) -> list[str]:
        """Return each command in text on one line, without the comments."""
        lines = [
            line for line in text.splitlines() if not line.lstrip().startswith("#")
        ]
        joined = re.sub(r"\\\n\s*", " ", "\n".join(lines))
        return [command.strip() for command in re.split(r"\n|&&|[;|]", joined)]

    @classmethod
    def installs_only_from_lock(cls, text: str) -> bool:
        """Tell whether text installs from uv.lock and refuses to change it."""
        commands = cls.commands(text)
        from_lock = [
            command
            for command in commands
            if re.search(SecurityChecksConstants.LOCK_COMMAND_PATTERN, command)
        ]
        return (
            bool(from_lock)
            and all("--locked" in command.split() for command in from_lock)
            and not any(
                re.search(SecurityChecksConstants.UNLOCKED_INSTALL_PATTERN, command)
                for command in commands
            )
        )
