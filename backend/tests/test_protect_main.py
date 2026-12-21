import json
import os
import subprocess
import sys
from pathlib import Path
from typing import Any

from pydantic import BaseModel

from tests.constants import ProtectMainConstants

# Runs as the "gh" executable. It keeps its state next to itself: it answers from
# rulesets.json and appends every call to calls.jsonl.
GH_STAND_IN = '''\
import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

STATE = Path(__file__).resolve().parent
RULESETS_ENDPOINT = "repos/{owner}/{repo}/rulesets"


class LoudParser(argparse.ArgumentParser):
    """Argument parser that reports bad arguments as an unexpected call."""

    def error(self, message):
        """Raise instead of exiting, so the call is still recorded."""
        raise ValueError(message)


class GhStandIn:
    """Answers the "gh api" calls about rulesets without any network."""

    def __init__(self, arguments):
        """Start the record of this call."""
        self.arguments = arguments
        self.call = {
            "arguments": arguments,
            "method": None,
            "endpoint": None,
            "body": None,
            "error": None,
        }

    def parse(self):
        """Parse the supported "gh api" options."""
        parser = LoudParser(prog="gh", allow_abbrev=False, add_help=False)
        parser.add_argument("command", choices=["api"])
        parser.add_argument("endpoint")
        parser.add_argument("-X", "--method")
        parser.add_argument("--input")
        parser.add_argument("-H", "--header", action="append")
        parser.add_argument("-q", "--jq")
        parser.add_argument("--paginate", action="store_true")
        parser.add_argument("--silent", action="store_true")
        return parser.parse_args(self.arguments)

    def read_body(self, source):
        """Read the JSON request body from stdin or from a file."""
        if source is None:
            return None
        text = sys.stdin.read() if source == "-" else Path(source).read_text()
        return json.loads(text)

    def answer(self, options):
        """Return the JSON answer for the request, or raise if it is unexpected."""
        # Like the real gh, a request with a body is a POST by default.
        default_method = "GET" if options.input is None else "POST"
        method = (options.method or default_method).upper()
        body = self.read_body(options.input)
        endpoint = options.endpoint.partition("?")[0].strip("/")
        self.call.update(method=method, endpoint=endpoint, body=body)

        rulesets = json.loads((STATE / "rulesets.json").read_text())
        if endpoint == RULESETS_ENDPOINT:
            if method == "GET":
                return rulesets
            if method == "POST" and isinstance(body, dict):
                return {"id": 1, "source_type": "Repository", **body}
        parent, _, ruleset_id = endpoint.rpartition("/")
        if parent == RULESETS_ENDPOINT and method == "PUT" and isinstance(body, dict):
            for ruleset in rulesets:
                if str(ruleset["id"]) == ruleset_id:
                    return {**ruleset, **body}
            raise ValueError("Not Found (HTTP 404)")
        raise ValueError(f"unexpected request: {method} {options.endpoint}")

    def show(self, answer, options):
        """Print the answer the way gh does, with its --jq filter if given."""
        if options.silent:
            return
        text = json.dumps(answer)
        if options.jq is not None:
            jq = shutil.which("jq")
            if jq is None:
                raise ValueError("the stand-in needs jq to support --jq")
            text = subprocess.run(
                [jq, "-rc", options.jq],
                input=text,
                stdout=subprocess.PIPE,
                text=True,
                check=True,
            ).stdout.rstrip("\\n")
        if text:
            print(text)

    def run(self):
        """Handle the call, record it, and return the exit code."""
        try:
            options = self.parse()
            self.show(self.answer(options), options)
        except (ValueError, OSError, subprocess.CalledProcessError) as error:
            self.call["error"] = str(error)
            print(f"gh stand-in: {error}: {self.arguments}", file=sys.stderr)
        with (STATE / "calls.jsonl").open("a") as calls:
            calls.write(json.dumps(self.call) + "\\n")
        return 0 if self.call["error"] is None else 1


sys.exit(GhStandIn(sys.argv[1:]).run())
'''


class GhCall(BaseModel):
    """One call that the command made to the gh stand-in."""

    arguments: list[str]
    method: str | None
    endpoint: str | None
    body: Any
    error: str | None


class FakeGitHub:
    """A GitHub repository that is only reachable through a gh stand-in."""

    def __init__(self, directory: Path, rulesets: list[dict[str, Any]]) -> None:
        """Install the gh stand-in in directory, answering with these rulesets."""
        self.directory = directory
        directory.mkdir()
        (directory / "rulesets.json").write_text(json.dumps(rulesets))
        executable = directory / "gh"
        executable.write_text(f"#!{sys.executable}\n{GH_STAND_IN}")
        executable.chmod(0o755)

    def calls(self) -> list[GhCall]:
        """Return every call received so far, in order."""
        log = self.directory / "calls.jsonl"
        if not log.exists():
            return []
        return [
            GhCall.model_validate_json(line) for line in log.read_text().splitlines()
        ]


class TestProtectMain:
    """Scenarios for the make protect-main command."""

    @staticmethod
    def run_protect_main(github: FakeGitHub) -> subprocess.CompletedProcess[str]:
        """Run make protect-main at the repo root against the fake GitHub."""
        # This test also runs under the real "make test", so the outer make's
        # variables must not leak in.
        env = {
            name: value
            for name, value in os.environ.items()
            if not name.startswith(("MAKE", "MFLAGS"))
        }
        env["PATH"] = f"{github.directory}{os.pathsep}{env['PATH']}"
        # Even a real gh, called by its full path, could not change GitHub.
        env["GH_TOKEN"] = "not-a-real-token"
        return subprocess.run(
            ["make", "protect-main"],
            cwd=ProtectMainConstants.REPO_ROOT,
            env=env,
            stdin=subprocess.DEVNULL,
            capture_output=True,
            text=True,
            timeout=ProtectMainConstants.MAKE_TIMEOUT_SECONDS,
        )

    def protect(self, github: FakeGitHub) -> list[GhCall]:
        """Run the command, check that it and its gh calls succeed, return the calls."""
        result = self.run_protect_main(github)
        assert result.returncode == 0, result.stdout + result.stderr
        calls = github.calls()
        assert [call for call in calls if call.error is not None] == []
        return calls

    def protect_new_repository(self, tmp_path: Path) -> dict[str, Any]:
        """Protect a repository without rulesets and return the only one created."""
        calls = self.protect(FakeGitHub(tmp_path / "github", rulesets=[]))
        created = [call.body for call in calls if call.method == "POST"]
        assert len(created) == 1, calls
        return created[0]

    @staticmethod
    def only_rule(ruleset: dict[str, Any], rule_type: str) -> dict[str, Any]:
        """Return the rule of this type, checking that there is exactly one."""
        rules = ruleset["rules"]
        matches = [rule for rule in rules if rule["type"] == rule_type]
        assert len(matches) == 1, f"{rule_type} rules in {rules}"
        return matches[0]

    def test_s1_1_protect_main_creates_one_active_ruleset_for_main_only(self, tmp_path):
        """make protect-main creates one active ruleset that targets only main."""
        # Act
        ruleset = self.protect_new_repository(tmp_path)

        # Assert
        assert ruleset.get("enforcement") == "active"
        assert ruleset.get("target") == "branch"
        assert ruleset.get("conditions") == {
            "ref_name": {"include": ["refs/heads/main"], "exclude": []}
        }

    def test_s1_2_protect_main_again_updates_the_same_ruleset(self, tmp_path):
        """make protect-main updates its own existing ruleset and adds no other."""
        # Arrange: like GitHub's list, these leave out the rules and conditions.
        unrelated = {
            "id": 101,
            "name": "release tags",
            "target": "tag",
            "source_type": "Repository",
            "enforcement": "active",
        }
        stale = {
            "id": 202,
            "name": "main",
            "target": "branch",
            "source_type": "Repository",
            "enforcement": "disabled",
        }
        github = FakeGitHub(tmp_path / "github", rulesets=[unrelated, stale])
        definition = json.loads(ProtectMainConstants.RULESET_DEFINITION.read_text())

        # Act
        calls = self.protect(github)

        # Assert
        changes = [call for call in calls if call.method != "GET"]
        assert [(call.method, call.endpoint) for call in changes] == [
            ("PUT", "repos/{owner}/{repo}/rulesets/202")
        ]
        assert changes[0].body == definition

    def test_s1_3_protect_main_requires_a_pull_request_without_approval(self, tmp_path):
        """make protect-main requires a pull request, but no approving review."""
        # Act
        ruleset = self.protect_new_repository(tmp_path)

        # Assert
        parameters = self.only_rule(ruleset, "pull_request")["parameters"]
        approval = {
            "required_approving_review_count": 0,
            "require_code_owner_review": False,
            "require_last_push_approval": False,
        }
        assert {name: parameters.get(name) for name in approval} == approval

    def test_s2_protect_main_rejects_direct_pushes_from_everyone(self, tmp_path):
        """make protect-main requires a pull request and lets nobody bypass it."""
        # Act
        ruleset = self.protect_new_repository(tmp_path)

        # Assert
        self.only_rule(ruleset, "pull_request")
        # An update without this key could keep the bypass actors already set.
        assert "bypass_actors" in ruleset, f"bypass_actors is missing in {ruleset}"
        assert ruleset["bypass_actors"] == []

    def test_s3_protect_main_blocks_a_merge_with_an_unresolved_conversation(
        self, tmp_path
    ):
        """make protect-main requires every review conversation to be resolved."""
        # Act
        ruleset = self.protect_new_repository(tmp_path)

        # Assert
        parameters = self.only_rule(ruleset, "pull_request")["parameters"]
        assert parameters.get("required_review_thread_resolution") is True

    def test_s4_protect_main_rejects_a_force_push(self, tmp_path):
        """make protect-main blocks force-pushes to main."""
        # Act
        ruleset = self.protect_new_repository(tmp_path)

        # Assert
        self.only_rule(ruleset, "non_fast_forward")

    def test_s5_protect_main_rejects_the_deletion_of_main(self, tmp_path):
        """make protect-main blocks the deletion of main."""
        # Act
        ruleset = self.protect_new_repository(tmp_path)

        # Assert
        self.only_rule(ruleset, "deletion")
