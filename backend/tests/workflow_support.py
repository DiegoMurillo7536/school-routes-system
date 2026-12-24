import json
import re
from pathlib import Path
from types import SimpleNamespace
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
        self.permissions: dict[str, str] | str | None = workflow.get("permissions")

    def job_ids_named(self, name: str) -> list[str]:
        """Return the ID of each job that GitHub shows with this name."""
        return [job_id for job_id, job in self.jobs.items() if job.get("name") == name]

    def run_commands(self, job_id: str) -> str:
        """Return the shell commands that the steps of a job run, in order."""
        steps = self.jobs[job_id].get("steps", [])
        return "\n".join(step["run"] for step in steps if "run" in step)

    def steps_using(self, job_id: str, action: str) -> list[dict[str, Any]]:
        """Return the steps of a job that use action, at any version."""
        return [
            step
            for step in self.jobs[job_id].get("steps", [])
            if step.get("uses", "").partition("@")[0] == action
        ]

    def jobs_that_can_write(self, scope: str) -> list[str]:
        """Return the ID of each job whose token can write to scope."""
        return [
            job_id
            for job_id, job in self.jobs.items()
            if self._can_write(job.get("permissions", self.permissions), scope)
        ]

    @staticmethod
    def _can_write(permissions: dict[str, str] | str | None, scope: str) -> bool:
        """Tell whether permissions, a list or a word for all of them, write to scope."""
        if isinstance(permissions, dict):
            return permissions.get(scope) == "write"
        return permissions == "write-all"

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


class RulesetFile:
    """The rules that GitHub applies to a branch, read from their file."""

    def __init__(self, path: Path) -> None:
        """Read the ruleset in path."""
        self.rules: list[dict[str, Any]] = json.loads(path.read_text())["rules"]

    def required_checks(self) -> list[dict[str, Any]]:
        """Return the checks that must pass before merging."""
        return self._items("required_status_checks", "required_status_checks")

    def code_scanning_tools(self) -> list[dict[str, str]]:
        """Return the tools whose alerts block a merge, with their severities."""
        return self._items("code_scanning", "code_scanning_tools")

    def _items(self, rule_type: str, parameter: str) -> list[dict[str, Any]]:
        """Return what the rules of one type list in a parameter."""
        return [
            item
            for rule in self.rules
            if rule["type"] == rule_type
            for item in rule["parameters"][parameter]
        ]


class DependabotFile:
    """The updates that Dependabot looks for, read from its file."""

    def __init__(self, path: Path) -> None:
        """Read the settings in path, or none if the file does not exist."""
        settings = yaml.safe_load(path.read_text()) if path.is_file() else {}
        self.version: int | None = settings.get("version")
        self.updates: list[dict[str, Any]] = settings.get("updates", [])

    def updated_packages(self) -> list[tuple[str, str]]:
        """Return each ecosystem with each of its folders, in order."""
        return sorted(
            (update["package-ecosystem"], folder)
            for update in self.updates
            for folder in update.get("directories", [update.get("directory")])
        )


class ShellCommands:
    """Reads the shell commands of a workflow, a script or a Dockerfile."""

    @staticmethod
    def split(text: str) -> list[str]:
        """Return each command in text on one line, without the comments."""
        lines = [
            line for line in text.splitlines() if not line.lstrip().startswith("#")
        ]
        joined = re.sub(r"\\\n\s*", " ", "\n".join(lines))
        return [command.strip() for command in re.split(r"\n|&&|[;|]", joined)]


class InstallCommands:
    """Reads how shell commands install the backend."""

    @staticmethod
    def installs_only_from_lock(text: str) -> bool:
        """Tell whether text installs from uv.lock and refuses to change it."""
        commands = ShellCommands.split(text)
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


class JobCondition:
    """The "if" of a job, evaluated the way GitHub does.

    It understands github.event_name, the status functions, comparisons and the
    operators !, && and ||.
    """

    STATUS_FUNCTION_PATTERN = r"\b(?:always|cancelled|failure|success)\(\)"

    def __init__(self, job: dict[str, Any]) -> None:
        """Read the condition of a job, which always runs on success without one."""
        condition = str(job.get("if", "success()")).strip()
        condition = condition.removeprefix("${{").removesuffix("}}")
        # GitHub adds success() to a condition without any status function.
        if not re.search(self.STATUS_FUNCTION_PATTERN, condition):
            condition = f"success() && ({condition})"
        condition = condition.replace("&&", " and ").replace("||", " or ")
        self.expression = " ".join(re.sub(r"!(?!=)", " not ", condition).split())

    def runs(self, event: str, needs_passed: bool) -> bool:
        """Tell whether the job runs for an event, given how the needed jobs ended."""
        names = {
            "github": SimpleNamespace(event_name=event),
            "always": lambda: True,
            "cancelled": lambda: False,
            "failure": lambda: not needs_passed,
            "success": lambda: needs_passed,
        }
        # The expression comes from this repository, not from a user.
        return bool(eval(self.expression, {"__builtins__": {}}, names))
