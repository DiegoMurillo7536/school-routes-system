import argparse
import json
import sys
from pathlib import Path


class AuditStandIn:
    """Acts as npm, uv or pip-audit in make audit, without any network.

    Its folder has findings.json, with what each audit finds, and calls.jsonl,
    where every call is recorded.
    """

    EXPORTED_PACKAGE = "example-package==1.0.0 --hash=sha256:" + "0" * 64
    SEVERITIES = ("low", "moderate", "high", "critical")

    def __init__(self, tool: str, directory: Path) -> None:
        """Act as tool, with the state that is kept in directory."""
        self.tool = tool
        self.directory = directory
        self.findings = json.loads((directory / "findings.json").read_text())

    def npm(self, arguments: list[str]) -> int:
        """Fail, like npm audit, if the finding is as severe as the level asked."""
        parser = argparse.ArgumentParser(prog="npm", allow_abbrev=False)
        parser.add_argument("command", choices=["audit"])
        parser.add_argument(
            "--audit-level", choices=self.SEVERITIES, default=self.SEVERITIES[0]
        )
        parser.add_argument("--prefix", type=Path, default=Path())
        options, _ = parser.parse_known_args(arguments)
        if not (options.prefix / "package-lock.json").is_file():
            parser.error("there is no package-lock.json to audit")
        severity = self.findings["npm"]
        if severity is None:
            return 0
        print(f"npm stand-in: found a {severity} vulnerability")
        level = self.SEVERITIES.index(options.audit_level)
        return int(self.SEVERITIES.index(severity) >= level)

    def uv(self, arguments: list[str]) -> int:
        """Write a list with one package, like uv export --locked."""
        parser = argparse.ArgumentParser(prog="uv", allow_abbrev=False)
        parser.add_argument("command", choices=["export"])
        parser.add_argument("--locked", action="store_true", required=True)
        parser.add_argument("-o", "--output-file", type=Path)
        parser.add_argument("--project", "--directory", type=Path, default=Path())
        options, _ = parser.parse_known_args(arguments)
        if not (options.project / "uv.lock").is_file():
            parser.error("there is no uv.lock to export")
        if options.output_file is None:
            print(self.EXPORTED_PACKAGE)
        else:
            options.output_file.write_text(f"{self.EXPORTED_PACKAGE}\n")
        return 0

    def pip_audit(self, arguments: list[str]) -> int:
        """Fail, like pip-audit, if the exported list has a vulnerable package."""
        parser = argparse.ArgumentParser(prog="pip-audit", allow_abbrev=False)
        parser.add_argument("-r", "--requirement", type=Path, required=True)
        options, _ = parser.parse_known_args(arguments)
        if self.EXPORTED_PACKAGE not in options.requirement.read_text():
            parser.error("the list does not have the packages that uv exported")
        if self.findings["pip-audit"]:
            print("pip-audit stand-in: found 1 known vulnerability in 1 package")
            return 1
        return 0

    def run(self, arguments: list[str]) -> int:
        """Handle the call, record it if it was a valid one, return its exit code."""
        tools = {"npm": self.npm, "uv": self.uv, "pip-audit": self.pip_audit}
        exit_code = tools[self.tool](arguments)
        with (self.directory / "calls.jsonl").open("a") as calls:
            calls.write(json.dumps(self.tool) + "\n")
        return exit_code


if __name__ == "__main__":
    stand_in = AuditStandIn(sys.argv[1], Path(sys.argv[2]))
    sys.exit(stand_in.run(sys.argv[3:]))
