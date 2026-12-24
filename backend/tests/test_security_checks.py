import re
import tomllib

from tests.constants import SecurityChecksConstants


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
        """Return the text of the Dockerfile and of each job that uses the backend."""
        workflow = SecurityChecksConstants.CHECKS_WORKFLOW.read_text()
        jobs = workflow.partition("\njobs:\n")[2]
        # Splitting by a pattern with a group gives: "", ID, text, ID, text...
        parts = re.split(SecurityChecksConstants.JOB_START_PATTERN, jobs)[1:]
        places = {
            job: text
            for job, text in zip(parts[::2], parts[1::2], strict=True)
            if SecurityChecksConstants.BACKEND_STEP in text
        }
        assert places, "No job of checks.yml uses the backend"
        dockerfile = SecurityChecksConstants.BACKEND_DOCKERFILE
        return {**places, dockerfile.name: dockerfile.read_text()}

    @staticmethod
    def commands(text: str) -> list[str]:
        """Return each command in text on one line, without the comments."""
        lines = [
            line for line in text.splitlines() if not line.lstrip().startswith("#")
        ]
        joined = re.sub(r"\\\n\s*", " ", "\n".join(lines))
        return [command.strip() for command in re.split(r"\n|&&|[;|]", joined)]

    def installs_only_from_lock(self, text: str) -> bool:
        """Tell whether text installs from uv.lock and refuses to change it."""
        commands = self.commands(text)
        from_lock = [
            command
            for command in commands
            if re.search(SecurityChecksConstants.LOCK_COMMAND_PATTERN, command)
        ]
        return (
            bool(from_lock)
            and all("--locked" in command.split() for command in from_lock)
            and not any(
                re.search(SecurityChecksConstants.UNLOCKED_INSTALL_PATTERN, command)
                for command in commands
            )
        )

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
            if not self.installs_only_from_lock(text)
        ]

        # Assert
        assert {
            "packages without their exact version in uv.lock": not_locked,
            "places that do not install only from uv.lock": not_from_lock,
        } == {
            "packages without their exact version in uv.lock": [],
            "places that do not install only from uv.lock": [],
        }
