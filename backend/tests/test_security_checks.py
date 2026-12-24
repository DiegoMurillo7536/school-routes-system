import re
import tomllib
from typing import Any

import pytest

from tests.audit_support import FakeAudits
from tests.constants import (
    PackageUpdatesConstants,
    RepositoryConstants,
    SecurityChecksConstants,
    SecurityReportConstants,
)
from tests.issues_support import CodeAlert, FakeRepository
from tests.workflow_support import (
    DependabotFile,
    InstallCommands,
    JobCondition,
    RulesetFile,
    ShellCommands,
    WorkflowFile,
)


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


class RequiredCheckAssertions:
    """What every check that blocks a pull request to main must meet."""

    @staticmethod
    def assert_required_on_main(
        workflow: WorkflowFile, job_ids: list[str], check: str
    ) -> None:
        """Assert that one job reports check on main, and that merging needs it."""
        assert workflow.triggers.get("pull_request") == {"branches": ["main"]}
        assert workflow.triggers.get("push") == {"branches": ["main"]}
        assert len(job_ids) == 1, "One job must have the name of the check"
        ruleset = RulesetFile(SecurityChecksConstants.RULESET_DEFINITION)
        assert {
            "context": check,
            "integration_id": SecurityChecksConstants.ACTIONS_INTEGRATION_ID,
        } in ruleset.required_checks()

    @staticmethod
    def assert_failure_counts(*parts: dict[str, Any]) -> None:
        """Assert that no part, a job or a step, can be skipped or fail unnoticed."""
        # GitHub counts a skipped job as passed, and an ignored failure too.
        for settings in parts:
            assert "if" not in settings
            assert "continue-on-error" not in settings


class TestVulnerablePackages(RequiredCheckAssertions):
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

        # Act
        job_ids = workflow.job_ids_named(SecurityChecksConstants.PACKAGE_CHECK)

        # Assert
        self.assert_required_on_main(
            workflow, job_ids, SecurityChecksConstants.PACKAGE_CHECK
        )
        job = workflow.jobs[job_ids[0]]
        audit_steps = [
            step
            for step in job["steps"]
            if step.get("run", "").strip() == SecurityChecksConstants.AUDIT_COMMAND
        ]
        assert len(audit_steps) == 1, "One step must only run make audit"
        self.assert_failure_counts(job, audit_steps[0])
        assert InstallCommands.installs_only_from_lock(
            workflow.run_commands(job_ids[0])
        )


class TestSecurityMistakes(RequiredCheckAssertions):
    """Scenarios for blocking a security mistake in our code."""

    def test_s1_pull_request_is_blocked_by_a_serious_security_mistake(self):
        """CodeQL reads all our code, and its serious alerts block the merge."""
        # Arrange
        workflow = WorkflowFile(SecurityChecksConstants.SECURITY_WORKFLOW)
        ruleset = RulesetFile(SecurityChecksConstants.RULESET_DEFINITION)

        # Act
        job_ids = workflow.job_ids_named(SecurityChecksConstants.CODE_CHECK)

        # Assert
        self.assert_required_on_main(
            workflow, job_ids, SecurityChecksConstants.CODE_CHECK
        )
        job = workflow.jobs[job_ids[0]]
        # A matrix adds its values to the name, so the required check never arrives.
        assert "strategy" not in job
        # GitHub skips the job if one that it needs fails.
        assert "needs" not in job
        [init] = workflow.steps_using(job_ids[0], SecurityChecksConstants.CODEQL_INIT)
        [analyze] = workflow.steps_using(
            job_ids[0], SecurityChecksConstants.CODEQL_ANALYZE
        )
        self.assert_failure_counts(job, init, analyze)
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
        assert SecurityChecksConstants.CODEQL_RULE in ruleset.code_scanning_tools()


class TestWeeklyCheck:
    """Scenarios for finding new problems without changing the code."""

    @staticmethod
    def harmless_alerts() -> list[dict[str, Any]]:
        """Return more than one page of alerts that must not be reported."""
        return [
            CodeAlert.build("critical", state="fixed"),
            CodeAlert.build("high", state="dismissed"),
            CodeAlert.build(None),
            *[CodeAlert.build("medium")] * SecurityReportConstants.MORE_THAN_ONE_PAGE,
        ]

    @staticmethod
    def numbers_in(text: str) -> set[int]:
        """Return the numbers that text says, without those of its links."""
        without_links = re.sub(r"https?://[^\s)>]+", "", text)
        return {int(number) for number in re.findall(r"\b\d+\b", without_links)}

    @pytest.mark.parametrize(
        ("package_result", "code_result", "severities", "named", "not_named"),
        [
            pytest.param("success", "success", (), None, (), id="no problem"),
            pytest.param(
                "failure",
                "success",
                (),
                (SecurityChecksConstants.PACKAGE_CHECK,),
                (SecurityChecksConstants.CODE_CHECK,),
                id="vulnerable package",
            ),
            pytest.param(
                "success",
                "cancelled",
                (),
                (SecurityChecksConstants.CODE_CHECK,),
                (SecurityChecksConstants.PACKAGE_CHECK,),
                id="cancelled check",
            ),
            pytest.param("success", "success", ("high",), (), (), id="high alert"),
            pytest.param(
                "success", "success", ("critical",), (), (), id="critical alert"
            ),
            pytest.param(
                "success",
                "success",
                ("high", "critical", "high"),
                (),
                (),
                id="several alerts",
            ),
        ],
    )
    def test_s3_weekly_check_opens_an_issue_only_for_a_problem(
        self, tmp_path, package_result, code_result, severities, named, not_named
    ):
        """One issue says what is wrong, without the details of any alert."""
        # Arrange
        alerts = [
            *self.harmless_alerts(),
            *[CodeAlert.build(severity) for severity in severities],
        ]
        repository = FakeRepository(tmp_path / "github", alerts)

        # Act
        result = repository.report(
            package_result, code_result, SecurityReportConstants.RUN_URL
        )

        # Assert
        assert result.returncode == 0, result.stdout + result.stderr
        issues = repository.issues()
        if named is None:
            assert issues == []
            return
        assert len(issues) == 1
        body = issues[0]["body"]
        for text in (SecurityReportConstants.RUN_URL, *named):
            assert text in body
        for text in not_named:
            assert text not in body
        # Anybody can read the issue, but only the administrator sees the alerts.
        private = {text for alert in alerts for text in CodeAlert.private_texts(alert)}
        assert {text for text in private if text in body} == set()
        if severities:
            assert len(severities) in self.numbers_in(body)
            assert SecurityReportConstants.ALERTS_URL in body
        assert issues[0]["comments"] == []

    @pytest.mark.parametrize(
        ("closed", "expected_issues"),
        [
            pytest.param(False, 1, id="still open"),
            pytest.param(True, 2, id="already closed"),
        ],
    )
    def test_s3_weekly_check_comments_on_the_open_issue_of_an_earlier_week(
        self, tmp_path, closed, expected_issues
    ):
        """A new problem goes to the open issue, and to a new one if it was closed."""
        # Arrange: the first week finds one problem and the second week another.
        repository = FakeRepository(tmp_path / "github", [CodeAlert.build("high")])
        first = repository.report("success", "success", SecurityReportConstants.RUN_URL)
        assert first.returncode == 0, first.stdout + first.stderr
        [earlier] = repository.issues()
        # Its title has the same words, but it is about something else.
        repository.add_issue(f"Improve the text of: {earlier['title']}")
        if closed:
            repository.close_issues()

        # Act
        second = repository.report(
            "failure", "success", SecurityReportConstants.NEXT_RUN_URL
        )

        # Assert
        assert second.returncode == 0, second.stdout + second.stderr
        earlier, by_hand, *new = repository.issues()
        assert by_hand["comments"] == []
        assert 1 + len(new) == expected_issues
        texts = [issue["body"] for issue in new] if closed else earlier["comments"]
        assert len(texts) == 1
        assert SecurityReportConstants.NEXT_RUN_URL in texts[0]
        assert SecurityChecksConstants.PACKAGE_CHECK in texts[0]

    @pytest.mark.parametrize("broken_command", ["api", "issue list", "issue create"])
    def test_s3_weekly_check_fails_when_it_cannot_use_github(
        self, tmp_path, broken_command
    ):
        """An error of GitHub makes the check fail instead of hiding the problem."""
        # Arrange
        repository = FakeRepository(
            tmp_path / "github",
            [CodeAlert.build("high")],
            broken_command=broken_command,
        )

        # Act
        result = repository.report(
            "success", "success", SecurityReportConstants.RUN_URL
        )

        # Assert
        assert broken_command in repository.calls(), result.stderr
        assert result.returncode != 0
        assert repository.issues() == []

    def test_s3_security_checks_run_every_monday_and_report_their_result(self):
        """Every Monday, or by hand, a last job reports how the checks ended."""
        # Arrange
        workflow = WorkflowFile(SecurityChecksConstants.SECURITY_WORKFLOW)
        [package_job] = workflow.job_ids_named(SecurityChecksConstants.PACKAGE_CHECK)
        [code_job] = workflow.job_ids_named(SecurityChecksConstants.CODE_CHECK)

        # Act
        crons = [entry["cron"] for entry in workflow.triggers.get("schedule", [])]
        report_jobs = [
            job_id
            for job_id in workflow.jobs
            if SecurityReportConstants.SCRIPT_PATH in workflow.run_commands(job_id)
        ]

        # Assert
        assert len(crons) == 1, "The security checks must run once a week"
        assert re.fullmatch(SecurityReportConstants.MONDAY_PATTERN, crons[0])
        assert "workflow_dispatch" in workflow.triggers
        assert len(report_jobs) == 1, "One job must run the script"
        job = workflow.jobs[report_jobs[0]]
        assert set(job["needs"]) == {package_job, code_job}
        condition = JobCondition(job)
        events = (
            SecurityReportConstants.WEEKLY_EVENTS
            | SecurityReportConstants.CHANGE_EVENTS
        )
        for needs_passed in (True, False):
            assert {
                event for event in events if condition.runs(event, needs_passed)
            } == SecurityReportConstants.WEEKLY_EVENTS
        assert workflow.jobs_that_can_write("issues") == report_jobs
        assert job["permissions"] == {
            "contents": "read",
            "issues": "write",
            "security-events": "read",
        }
        assert workflow.steps_using(report_jobs[0], SecurityReportConstants.CHECKOUT)
        [step] = [
            step
            for step in job["steps"]
            if SecurityReportConstants.SCRIPT_PATH in step.get("run", "")
        ]
        RequiredCheckAssertions.assert_failure_counts(step)
        assert "continue-on-error" not in job
        env = {
            name: re.sub(r"\s", "", str(value))
            for name, value in {**job.get("env", {}), **step.get("env", {})}.items()
        }
        assert env["PACKAGE_SECURITY_RESULT"] == f"${{{{needs.{package_job}.result}}}}"
        assert env["CODE_SECURITY_RESULT"] == f"${{{{needs.{code_job}.result}}}}"
        assert env["GH_REPO"] == "${{github.repository}}"
        assert env["GH_TOKEN"] in ("${{github.token}}", "${{secrets.GITHUB_TOKEN}}")
        assert "${{github.run_id}}" in env["RUN_URL"]


class TestPackageUpdates:
    """Scenarios for receiving the updates of the packages as pull requests."""

    @staticmethod
    def places_that_merge() -> list[str]:
        """Return the workflows and scripts that could merge or approve by themselves."""
        workflows = [
            path
            for path in RepositoryConstants.WORKFLOWS.iterdir()
            if path.suffix in (".yml", ".yaml")
        ]
        assert workflows, "No workflow was found"
        scripts = RepositoryConstants.SCRIPTS.glob("*.py")
        with_merge = [
            path.name
            for path in [*workflows, *scripts]
            if any(
                re.search(PackageUpdatesConstants.MERGE_PATTERN, command)
                for command in ShellCommands.split(path.read_text())
            )
        ]
        with_permission = [
            f"{path.name}: {job_id} can write {scope}"
            for path in workflows
            for scope in PackageUpdatesConstants.MERGE_SCOPES
            for job_id in WorkflowFile(path).jobs_that_can_write(scope)
        ]
        return with_merge + with_permission

    def test_s4_updates_arrive_weekly_in_pull_requests_that_nothing_merges(self):
        """Every Monday each part gets one pull request, and a person merges it."""
        # Arrange
        dependabot = DependabotFile(PackageUpdatesConstants.DEPENDABOT)

        # Act
        updated = dependabot.updated_packages()
        merging = self.places_that_merge()

        # Assert
        assert merging == []
        assert updated == PackageUpdatesConstants.UPDATED_PACKAGES, (
            "Dependabot must update the frontend, the backend and the actions"
        )
        assert dependabot.version == 2
        for update in dependabot.updates:
            assert update["schedule"]["interval"] == "weekly"
            # Dependabot uses Monday when the day is not set.
            assert update["schedule"].get("day", "monday") == "monday"
            [group] = update["groups"].values()
            # Any other setting would leave some updates out of the group.
            assert {"applies-to": "version-updates", **group} == {
                "applies-to": "version-updates",
                "patterns": ["*"],
            }
            # A limit of 0 turns the weekly updates off.
            assert update.get("open-pull-requests-limit") != 0
            # The required checks only run in pull requests to main.
            assert update.get("target-branch", "main") == "main"
