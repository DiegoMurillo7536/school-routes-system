from pathlib import Path
from typing import Any

import yaml


class WorkflowFile:
    """The jobs of a GitHub Actions workflow, read from its file."""

    def __init__(self, path: Path) -> None:
        """Read the jobs of the workflow in path."""
        self.jobs: dict[str, dict[str, Any]] = yaml.safe_load(path.read_text())["jobs"]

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
