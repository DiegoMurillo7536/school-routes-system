import os

import pytest

from tests.constants import MakeConstants
from tests.make_runner import MakeRunner


class TestMakeTest:
    """Scenarios for the make test command."""

    @pytest.mark.parametrize(
        ("backend_exit", "frontend_exit", "make_succeeds"),
        [
            pytest.param(0, 0, True, id="both-pass"),
            pytest.param(1, 0, False, id="backend-fails"),
            pytest.param(0, 1, False, id="frontend-fails"),
        ],
    )
    def test_s7_make_test_runs_both_suites_and_fails_if_either_fails(
        self, tmp_path, backend_exit, frontend_exit, make_succeeds
    ):
        """make test runs both real suites by default and fails if either fails."""
        if MakeConstants.RECURSION_GUARD in os.environ:
            pytest.fail("make test ignored BACKEND_TEST and ran pytest again")

        # Arrange: cheap stand-ins replace the suites, so pytest does not run itself.
        backend_ran = tmp_path / "backend-ran"
        frontend_ran = tmp_path / "frontend-ran"

        # Act
        result = MakeRunner.run(
            "test",
            f"BACKEND_TEST={MakeRunner.stand_in(backend_ran, backend_exit)}",
            f"FRONTEND_TEST={MakeRunner.stand_in(frontend_ran, frontend_exit)}",
        )
        dry_run = MakeRunner.run("-n", "test")

        # Assert
        make_output = result.stdout + result.stderr
        assert backend_ran.exists(), make_output
        assert frontend_ran.exists(), make_output
        assert (result.returncode == 0) == make_succeeds, make_output

        # The default commands must be the real suites, each from its own folder.
        assert dry_run.returncode == 0, dry_run.stderr
        default_commands = dry_run.stdout.splitlines()
        assert any(
            "backend" in line and "pytest" in line for line in default_commands
        ), dry_run.stdout
        assert any(
            "frontend" in line and "npm test" in line for line in default_commands
        ), dry_run.stdout
