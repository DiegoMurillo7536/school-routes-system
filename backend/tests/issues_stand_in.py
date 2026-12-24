import argparse
import json
import os
import re
import sys
from pathlib import Path
from typing import Any
from urllib.parse import parse_qsl


class IssuesStandIn:
    """Acts as gh for one repository's alerts and issues, without any network.

    Its folder has state.json, with the repository, and calls.jsonl, where every
    call that it understands is recorded.
    """

    ISSUE_FIELDS = ("number", "title", "body", "state", "url")
    MAIN_REFS = ("main", "refs/heads/main")

    def __init__(self, directory: Path) -> None:
        """Act on the repository that is kept in directory."""
        self.directory = directory
        self.state = json.loads((directory / "state.json").read_text())

    def parse(self, arguments: list[str]) -> argparse.Namespace:
        """Parse the supported commands, and exit with an error for any other."""
        parser = argparse.ArgumentParser(prog="gh", allow_abbrev=False)
        commands = parser.add_subparsers(dest="command", required=True)
        api = commands.add_parser("api", allow_abbrev=False)
        api.add_argument("endpoint")
        api.add_argument("-X", "--method")
        api.add_argument("-H", "--header", action="append")
        api.add_argument(
            "-f", "--raw-field", "-F", "--field", action="append", default=[]
        )
        api.add_argument("--paginate", action="store_true")
        api.add_argument("--slurp", action="store_true")
        issue = commands.add_parser("issue", allow_abbrev=False)
        actions = issue.add_subparsers(dest="action", required=True)
        listing = actions.add_parser("list", allow_abbrev=False)
        listing.add_argument(
            "-s", "--state", choices=["open", "closed", "all"], default="open"
        )
        listing.add_argument("-S", "--search", default="")
        listing.add_argument("-L", "--limit", type=int, default=30)
        listing.add_argument("--json", required=True)
        create = actions.add_parser("create", allow_abbrev=False)
        create.add_argument("-t", "--title", required=True)
        comment = actions.add_parser("comment", allow_abbrev=False)
        comment.add_argument("issue")
        for action in (create, comment):
            body = action.add_mutually_exclusive_group(required=True)
            body.add_argument("-b", "--body")
            body.add_argument("-F", "--body-file")
        for action in (listing, create, comment):
            action.add_argument("-R", "--repo")
        return parser.parse_args(arguments)

    def check_repository(self, repository: str | None) -> None:
        """Raise unless the call is about the repository of the test."""
        if repository != self.state["repository"]:
            raise ValueError(f"unexpected repository: {repository}")

    def read_alerts(self, options: argparse.Namespace) -> None:
        """Print the alerts that match the query, in pages like the real API."""
        # Like the real gh, a request with fields is a POST by default.
        method = options.method or ("POST" if options.raw_field else "GET")
        path, _, query = options.endpoint.strip("/").partition("?")
        repository = os.environ.get("GH_REPO", "")
        path = path.replace("{owner}/{repo}", repository)
        found = re.fullmatch(r"repos/([^/]+/[^/]+)/code-scanning/alerts", path)
        if method.upper() != "GET" or not found:
            raise ValueError(f"unexpected request: {method} {options.endpoint}")
        self.check_repository(found[1])
        settings = dict(parse_qsl(query))
        settings.update(field.split("=", 1) for field in options.raw_field)
        alerts = [
            alert for alert in self.state["alerts"] if self.matches(alert, settings)
        ]
        size = min(int(settings.get("per_page", 30)), 100)
        pages = [
            alerts[start : start + size] for start in range(0, len(alerts), size)
        ] or [[]]
        if not options.paginate:
            page = int(settings.get("page", 1))
            pages = pages[page - 1 : page] or [[]]
        if options.slurp:
            print(json.dumps(pages))
        else:
            # The real gh joins the pages of a list into one list.
            print(json.dumps([alert for page in pages for alert in page]))

    def matches(self, alert: dict[str, Any], settings: dict[str, str]) -> bool:
        """Tell whether an alert, which is always on main, matches the query."""
        severity = alert["rule"].get("security_severity_level")
        return (
            settings.get("ref", "main") in self.MAIN_REFS
            and settings.get("state", alert["state"]) == alert["state"]
            and settings.get("severity", severity) == severity
        )

    def list_issues(self, options: argparse.Namespace) -> None:
        """Print the requested fields of the issues that match the options."""
        fields = options.json.split(",")
        if not set(fields) <= set(self.ISSUE_FIELDS):
            raise ValueError(f"unknown JSON field in {options.json}")
        # Like GitHub's search, this finds the words in any order, not the exact
        # title. The qualifiers, such as in:title, are ignored.
        words = re.findall(r"\w+", re.sub(r"\w+:\S+", "", options.search.lower()))
        found = [
            {field: issue[field] for field in fields}
            for issue in self.state["issues"]
            if options.state in ("all", issue["state"].lower())
            and set(words) <= set(re.findall(r"\w+", issue["title"].lower()))
        ]
        print(json.dumps(found[: options.limit]))

    @staticmethod
    def read_body(options: argparse.Namespace) -> str:
        """Return the text of an issue or a comment, from the option or a file."""
        if options.body is not None:
            return options.body
        if options.body_file == "-":
            return sys.stdin.read()
        return Path(options.body_file).read_text()

    def create_issue(self, options: argparse.Namespace) -> None:
        """Open an issue and print its address."""
        number = len(self.state["issues"]) + 1
        issue = {
            "number": number,
            "title": options.title,
            "body": self.read_body(options),
            "state": "OPEN",
            "url": f"https://github.com/{self.state['repository']}/issues/{number}",
            "comments": [],
        }
        self.state["issues"].append(issue)
        print(issue["url"])

    def comment_on_issue(self, options: argparse.Namespace) -> None:
        """Add a comment to the issue with this number or address."""
        for issue in self.state["issues"]:
            if options.issue in (str(issue["number"]), issue["url"]):
                issue["comments"].append(self.read_body(options))
                print(f"{issue['url']}#issuecomment-1")
                return
        raise ValueError(f"there is no issue {options.issue}")

    def run(self, arguments: list[str]) -> int:
        """Handle the call, record it, and return its exit code."""
        options = self.parse(arguments)
        name = " ".join(
            part for part in (options.command, getattr(options, "action", None)) if part
        )
        with (self.directory / "calls.jsonl").open("a") as calls:
            calls.write(json.dumps(name) + "\n")
        handlers = {
            "api": self.read_alerts,
            "issue list": self.list_issues,
            "issue create": self.create_issue,
            "issue comment": self.comment_on_issue,
        }
        try:
            if name == self.state["broken_command"]:
                raise ValueError("HTTP 503: Service Unavailable")
            if name != "api":
                self.check_repository(options.repo or os.environ.get("GH_REPO"))
            handlers[name](options)
        except (ValueError, OSError) as error:
            print(f"gh stand-in: {error}", file=sys.stderr)
            return 1
        (self.directory / "state.json").write_text(json.dumps(self.state))
        return 0


if __name__ == "__main__":
    sys.exit(IssuesStandIn(Path(sys.argv[1])).run(sys.argv[2:]))
