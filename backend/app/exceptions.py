class CompanyNameTakenError(Exception):
    """Another company is already registered with the same name."""


class SchoolNameTakenError(Exception):
    """Another school is already saved with the same name."""


class UnknownCompanyError(Exception):
    """A school or a bus was given a company that is not registered."""


class UnknownSchoolError(Exception):
    """A student or some companies were given a school that is not registered."""


class BusFieldTakenError(Exception):
    """Another bus is already saved with the same value in a field."""

    def __init__(self, field: str) -> None:
        """Keep the path of the repeated field in the request."""
        super().__init__(field)
        self.field = field


class StudentDocumentTakenError(Exception):
    """Another student is already saved with the same document."""


class CompanyChoiceRejectedError(Exception):
    """A student was given a school or a bus that is not of the company."""

    def __init__(self, field: str) -> None:
        """Keep the field of the rejected choice."""
        super().__init__(field)
        self.field = field


class DatabaseUnavailableError(Exception):
    """The database cannot be reached, stopped answering or cannot save the data now."""
