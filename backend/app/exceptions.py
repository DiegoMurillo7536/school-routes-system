class CompanyNameTakenError(Exception):
    """Another company is already registered with the same name."""


class DatabaseUnavailableError(Exception):
    """The database cannot be reached or stopped answering."""
