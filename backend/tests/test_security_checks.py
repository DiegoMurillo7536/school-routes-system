import json
import re
import tomllib

import pytest

from tests.audit_support import FakeAudits
from tests.constants import SecurityChecksConstants
from tests.workflow_support import InstallCommands, RulesetFile, WorkflowFile


class TestSamePackagesEverywhere:
    """Scenarios for installing the backend from one list of exact versions."""

    @staticmethod
    def requested_versions() -> dict[str, set[str]]:
        """Return the version of each package that pyproject.toml asks for."""
        project = tomllib.loads(SecurityChecksConstants.BACKEND_PROJECT.read_text())
        requirements = [
            *project["project"]["dependencies"],
            *project["dependency-groups"]["dev"],
        ]
        versions = {}
        for requirement in requirements:
            package, _, version = requirement.partition("==")
            # The list names psycopg[binary] without its extra.
            versions[package.partition("[")[0].lower()] = {version}
        return versions

    @staticmethod
    def locked_versions() -> dict[str, set[str]]:
        """Return the versions of each package in uv.lock, or none without it."""
        if not SecurityChecksConstants.BACKEND_LOCK.is_file():
            return {}
        lock = tomllib.loads(SecurityChecksConstants.BACKEND_LOCK.read_text())
        versions = {}
        for package in lock["package"]:
            versions.setdefault(package["name"], set()).add(package.get("version"))
        return versions

    @staticmethod
    def places_that_install() -> dict[str, str]:
        """Return the commands of the Dockerfile and of each job that uses the backend."""
        workflow = WorkflowFile(SecurityChecksConstants.CHECKS_WORKFLOW)
        places = {
            job_id: workflow.run_commands(job_id)
            for job_id in workflow.jobs_working_in(
                SecurityChecksConstants.BACKEND_FOLDER
            )
        }
        assert places, "No job of checks.yml uses the backend"
        dockerfile = SecurityChecksConstants.BACKEND_DOCKERFILE
        return {**places, dockerfile.name: dockerfile.read_text()}

    def test_s5_backend_installs_the_same_exact_versions_everywhere(self):
        """GitHub and Docker install the backend from its list of exact versions."""
        # Arrange
        requested = self.requested_versions()
        places = self.places_that_install()

        # Act
        locked = self.locked_versions()
        not_locked = [
            package
            for package, version in requested.items()
            if locked.get(package) != version
        ]
        not_from_lock = [
            place
            for place, text in places.items()
            if not InstallCommands.installs_only_from_lock(text)
        ]

        # Assert
        assert {
            "packages without their exact version in uv.lock": not_locked,
            "places that do not install only from uv.lock": not_from_lock,
        } == {
            "packages without their exact version in uv.lock": [],
            "places that do not install only from uv.lock": [],
        }


class TestVulnerablePackages:
    """Scenarios for blocking a package with a known vulnerability."""

    @pytest.mark.parametrize(
        ("npm_severity", "pip_audit_finds", "blocked"),
        [
            pytest.param("high", False, True, id="frontend"),
            pytest.param(None, True, True, id="backend"),
            pytest.param("moderate", False, False, id="nothing serious"),
        ],
    )
    def test_s2_make_audit_fails_for_a_vulnerable_package(
        self, tmp_path, npm_severity, pip_audit_finds, blocked
    ):
        """make audit fails if either part is vulnerable, and always audits both."""
        # Arrange
        audits = FakeAudits(tmp_path / "audits", npm_severity, pip_audit_finds)

        # Act
        result = audits.run_make_audit()

        # Assert
        output = result.stdout + result.stderr
        assert audits.completed() == {"npm", "pip-audit"}, output
        assert (result.returncode != 0) == blocked, output

    def test_s2_pull_request_needs_the_package_security_check(self):
        """A pull request to main can't be merged until its packages are audited."""
        # Arrange
        path = SecurityChecksConstants.SECURITY_WORKFLOW
        assert path.is_file(), "No workflow runs the security checks"
        workflow = WorkflowFile(path)
        ruleset = json.loads(SecurityChecksConstants.RULESET_DEFINITION.read_text())

        # Act
        job_ids = workflow.job_ids_named(SecurityChecksConstants.PACKAGE_CHECK)
        required = [
            check
            for rule in ruleset["rules"]
            if rule["type"] == "required_status_checks"
            for check in rule["parameters"]["required_status_checks"]
        ]

        # Assert
        assert workflow.triggers.get("pull_request") == {"branches": ["main"]}
        assert workflow.triggers.get("push") == {"branches": ["main"]}
        assert len(job_ids) == 1, "One job must have the name of the check"
        job = workflow.jobs[job_ids[0]]
        audit_steps = [
            step
            for step in job["steps"]
            if step.get("run", "").strip() == SecurityChecksConstants.AUDIT_COMMAND
        ]
        assert len(audit_steps) == 1, "One step must only run make audit"
        # GitHub counts a skipped job as passed, and an ignored failure too.
        for settings in (job, audit_steps[0]):
            assert "if" not in settings
            assert "continue-on-error" not in settings
        assert InstallCommands.installs_only_from_lock(
            workflow.run_commands(job_ids[0])
        )
        assert {
            "context": SecurityChecksConstants.PACKAGE_CHECK,
            "integration_id": SecurityChecksConstants.ACTIONS_INTEGRATION_ID,
        } in required


class TestSecurityMistakes:
    """Scenarios for blocking a security mistake in our code."""

    def test_s1_pull_request_is_blocked_by_a_serious_security_mistake(self):
        """CodeQL reads all our code, and its serious alerts block the merge."""
        # Arrange
        workflow = WorkflowFile(SecurityChecksConstants.SECURITY_WORKFLOW)
        ruleset = RulesetFile(SecurityChecksConstants.RULESET_DEFINITION)

        # Act
        job_ids = workflow.job_ids_named(SecurityChecksConstants.CODE_CHECK)

        # Assert
        assert workflow.triggers.get("pull_request") == {"branches": ["main"]}
        assert workflow.triggers.get("push") == {"branches": ["main"]}
        assert len(job_ids) == 1, "One job must have the name of the check"
        job = workflow.jobs[job_ids[0]]
        # A matrix adds its values to the name, so the required check never arrives.
        assert "strategy" not in job
        # GitHub skips the job if one that it needs fails.
        assert "needs" not in job
        [init] = workflow.steps_using(job_ids[0], SecurityChecksConstants.CODEQL_INIT)
        [analyze] = workflow.steps_using(
            job_ids[0], SecurityChecksConstants.CODEQL_ANALYZE
        )
        # GitHub counts a skipped job as passed, and an ignored failure too.
        for settings in (job, init, analyze):
            assert "if" not in settings
            assert "continue-on-error" not in settings
        assert job["steps"].index(init) < job["steps"].index(analyze)
        commits = {step["uses"].partition("@")[2] for step in (init, analyze)}
        assert len(commits) == 1, "Both steps must use the same version of CodeQL"
        assert re.fullmatch(SecurityChecksConstants.COMMIT_PATTERN, commits.pop())
        languages = init["with"]["languages"].split(",")
        assert {
            language.strip() for language in languages
        } == SecurityChecksConstants.CODEQL_LANGUAGES
        # Only an uploaded result is shown with its file and line.
        assert analyze.get("with", {}).get("upload", "always") == "always"
        assert workflow.jobs_that_can_write("security-events") == job_ids
        assert {
            "context": SecurityChecksConstants.CODE_CHECK,
            "integration_id": SecurityChecksConstants.ACTIONS_INTEGRATION_ID,
        } in ruleset.required_checks()
        assert SecurityChecksConstants.CODEQL_RULE in ruleset.code_scanning_tools()
