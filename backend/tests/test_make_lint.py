import re

import pytest

from tests.make_runner import MakeRunner


class TestMakeLint:
    """Scenarios for the make lint command."""

    @staticmethod
    def runs_in_folder(dry_run_output: str, folder: str, command: str) -> bool:
        """Say whether a dry-run line runs the command pattern from the folder."""
        pattern = re.compile(rf"\bcd (?:\./)?{folder}\b.*(?:{command})(?![\w:-])")
        return any(pattern.search(line) for line in dry_run_output.splitlines())

    @pytest.mark.parametrize(
        ("backend_exit", "frontend_exit", "types_exit", "make_succeeds"),
        [
            pytest.param(0, 0, 0, True, id="all-pass"),
            pytest.param(1, 0, 0, False, id="backend-fails"),
            pytest.param(0, 1, 0, False, id="frontend-fails"),
            pytest.param(0, 0, 1, False, id="types-fail"),
        ],
    )
    def test_s1_make_lint_runs_every_linter_and_fails_if_any_fails(
        self, tmp_path, backend_exit, frontend_exit, types_exit, make_succeeds
    ):
        """make lint runs all three real linters by default and fails if any fails."""
        # Arrange
        backend_ran = tmp_path / "backend-ran"
        frontend_ran = tmp_path / "frontend-ran"
        types_ran = tmp_path / "types-ran"

        # Act
        result = MakeRunner.run(
            "lint",
            f"BACKEND_LINT={MakeRunner.stand_in(backend_ran, backend_exit)}",
            f"FRONTEND_LINT={MakeRunner.stand_in(frontend_ran, frontend_exit)}",
            f"FRONTEND_TYPE_CHECK={MakeRunner.stand_in(types_ran, types_exit)}",
        )
        dry_run = MakeRunner.run("-n", "lint")

        # Assert
        make_output = result.stdout + result.stderr
        assert backend_ran.exists(), make_output
        assert frontend_ran.exists(), make_output
        assert types_ran.exists(), make_output
        assert (result.returncode == 0) == make_succeeds, make_output

        # The default commands must be the real linters, each from its own folder.
        assert dry_run.returncode == 0, dry_run.stderr
        commands = dry_run.stdout
        assert self.runs_in_folder(commands, "backend", r"\bruff"), commands
        assert self.runs_in_folder(
            commands, "frontend", r"\boxlint|\bnpm run (?:-\S+ )*lint"
        ), commands
        assert self.runs_in_folder(commands, "frontend", r"\btsc"), commands
