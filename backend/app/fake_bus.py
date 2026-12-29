from faker import Faker

from app.constants import BusConstants, FakeBusConstants
from app.schemas import BusRequest, ConductorRequest, MonitorRequest


class FakeBus:
    """Invents buses, for the companies that are registered from a school."""

    # Creating it is slow, so all the buses share it.
    faker = Faker(FakeBusConstants.LOCALE)

    @staticmethod
    def create() -> BusRequest:
        """Return the random data of an invented bus, its conductor and its monitor."""
        faker = FakeBus.faker
        conductor_document, monitor_document = FakeBus.two_documents()
        return BusRequest(
            plate=faker.bothify(
                FakeBusConstants.PLATE_FORMAT, letters=FakeBusConstants.PLATE_LETTERS
            ),
            model=faker.random_element(FakeBusConstants.MODELS),
            color=faker.random_element(BusConstants.COLORS),
            conductor=ConductorRequest(
                name=FakeBus.full_name(),
                document=conductor_document,
                phone=faker.numerify(FakeBusConstants.PHONE_FORMAT),
                license_number=faker.numerify(FakeBusConstants.LICENSE_NUMBER_FORMAT),
            ),
            monitor=MonitorRequest(
                name=FakeBus.full_name(),
                document=monitor_document,
                phone=faker.numerify(FakeBusConstants.PHONE_FORMAT),
            ),
        )

    @staticmethod
    def full_name() -> str:
        """Return a first name and a last name."""
        return f"{FakeBus.faker.first_name()} {FakeBus.faker.last_name()}"

    @staticmethod
    def two_documents() -> tuple[str, str]:
        """Return two documents that are always different."""
        first = second = FakeBus.faker.numerify(FakeBusConstants.DOCUMENT_FORMAT)
        while second == first:
            second = FakeBus.faker.numerify(FakeBusConstants.DOCUMENT_FORMAT)
        return first, second
