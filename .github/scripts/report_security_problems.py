import json
import os
import subprocess
import sys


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

    def failed_checks(self) -> list[str]:
        """Return a line for each check that did not end in success."""
        results = {
            check: os.environ.get(variable, "unknown")
            for check, variable in ReportConstants.CHECK_RESULTS.items()
        }
        return [
            f"- **{check}** did not pass. Its result was `{result}`."
            for check, result in results.items()
            if result != "success"
        ]

    def count_serious_alerts(self) -> int:
        """Return how many open high or critical CodeQL alerts main has."""
        pages = json.loads(
            self.gh("api", ReportConstants.ALERTS_ENDPOINT, "--paginate", "--slurp")
        )
        return sum(
            alert["rule"].get("security_severity_level")
            in ReportConstants.SERIOUS_LEVELS
            for page in pages
            for alert in page
        )

    @staticmethod
    def describe_alerts(count: int) -> str:
        """Return how many serious alerts there are and where to see them."""
        # The repository is public, so anybody can read the issue. Never add a rule,
        # description, file, line or link of an alert: it would show how to attack.
        verb, noun = ("is", "alert") if count == 1 else ("are", "alerts")
        url = f"https://github.com/{os.environ['GH_REPO']}/security/code-scanning"
        return (
            f"There {verb} {count} open high or critical {noun} in CodeQL. Only people "
            f"who can write to the repository can see the details in "
            f"[code scanning]({url})."
        )

    def body(self, checks: list[str], alert_count: int) -> str:
        """Return the text for the administrator, in Markdown."""
        parts = ["The weekly security check found something to review."]
        if checks:
            parts += ["## Checks that did not pass", "\n".join(checks)]
        if alert_count:
            parts += [
                "## Serious problems in the code of main",
                self.describe_alerts(alert_count),
            ]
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
        alert_count = self.count_serious_alerts()
        if not checks and not alert_count:
            print("There are no security problems to report.")
            return
        number = self.open_issue()
        if number is None:
            target = ("create", "--title", ReportConstants.TITLE)
        else:
            target = ("comment", number)
        body = self.body(checks, alert_count)
        print(self.gh("issue", *target, "--body-file", "-", text=body).strip())


if __name__ == "__main__":
    try:
        SecurityReport().run()
    except GitHubError as error:
        sys.exit(f"Could not report the security problems: {error}")
