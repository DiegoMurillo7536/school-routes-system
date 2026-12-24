import json
import os
import subprocess
import sys
from typing import Any


class ReportConstants:
    """Fixed settings of the weekly security report."""

    # The next weeks look for the open issue by this title.
    TITLE = "The weekly security check found problems"
    CHECK_RESULTS = {
        "Package security": "PACKAGE_SECURITY_RESULT",
        "Code security": "CODE_SECURITY_RESULT",
    }
    SERIOUS_LEVELS = ("critical", "high")
    # gh fills in {owner}/{repo} from GH_REPO.
    ALERTS_ENDPOINT = (
        "repos/{owner}/{repo}/code-scanning/alerts"
        "?ref=refs/heads/main&state=open&tool_name=CodeQL&per_page=100"
    )


class GitHubError(Exception):
    """A gh command that failed."""


class SecurityReport:
    """Tells the administrator, in an issue, what the weekly check found."""

    @staticmethod
    def gh(*arguments: str, text: str | None = None) -> str:
        """Run gh with text as its input and return its output, or raise."""
        result = subprocess.run(
            ["gh", *arguments], input=text, capture_output=True, text=True
        )
        if result.returncode != 0:
            command = " ".join(arguments[:2])
            raise GitHubError(f"gh {command} failed: {result.stderr.strip()}")
        return result.stdout

    @staticmethod
    def as_code(text: str | None) -> str:
        """Return text as inline code, where Markdown and @mentions do nothing."""
        line = " ".join((text or "").replace("`", "'").split())
        return f"`{line or 'unknown'}`"

    def failed_checks(self) -> list[str]:
        """Return a line for each check that did not end in success."""
        results = {
            check: os.environ.get(variable)
            for check, variable in ReportConstants.CHECK_RESULTS.items()
        }
        return [
            f"- **{check}** did not pass. Its result was {self.as_code(result)}."
            for check, result in results.items()
            if result != "success"
        ]

    def serious_alerts(self) -> list[str]:
        """Return a line for each open high or critical CodeQL alert on main."""
        pages = json.loads(
            self.gh("api", ReportConstants.ALERTS_ENDPOINT, "--paginate", "--slurp")
        )
        return [
            self.describe(alert)
            for page in pages
            for alert in page
            if alert["rule"].get("security_severity_level")
            in ReportConstants.SERIOUS_LEVELS
        ]

    def describe(self, alert: dict[str, Any]) -> str:
        """Return a line that says what an alert is, where it is and its link."""
        rule = alert["rule"]
        location = alert["most_recent_instance"]["location"]
        place = f"{location['path']}:{location['start_line']}"
        return (
            f"- **{rule['security_severity_level']}** {self.as_code(rule['id'])}: "
            f"{self.as_code(rule.get('description'))} in {self.as_code(place)} "
            f"([see the alert]({alert['html_url']}))"
        )

    def body(self, checks: list[str], alerts: list[str]) -> str:
        """Return the text for the administrator, in Markdown."""
        parts = ["The weekly security check found something to review."]
        if checks:
            parts += ["## Checks that did not pass", "\n".join(checks)]
        if alerts:
            parts += ["## Serious problems in the code of main", "\n".join(alerts)]
        parts.append(f"[See the full run]({os.environ['RUN_URL']})")
        return "\n\n".join(parts)

    def open_issue(self) -> str | None:
        """Return the number of the open issue of an earlier week, if there is one."""
        search = f'"{ReportConstants.TITLE}" in:title'
        options = ("--state", "open", "--limit", "100", "--json", "number,title")
        issues = json.loads(self.gh("issue", "list", "--search", search, *options))
        # The search also finds longer titles.
        for issue in issues:
            if issue["title"] == ReportConstants.TITLE:
                return str(issue["number"])
        return None

    def run(self) -> None:
        """Report the problems, or do nothing when there are none."""
        checks = self.failed_checks()
        alerts = self.serious_alerts()
        if not checks and not alerts:
            print("There are no security problems to report.")
            return
        number = self.open_issue()
        if number is None:
            target = ("create", "--title", ReportConstants.TITLE)
        else:
            target = ("comment", number)
        body = self.body(checks, alerts)
        print(self.gh("issue", *target, "--body-file", "-", text=body).strip())


if __name__ == "__main__":
    try:
        SecurityReport().run()
    except GitHubError as error:
        sys.exit(f"Could not report the security problems: {error}")
