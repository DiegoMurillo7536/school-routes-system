import random
import string

from app.constants import BusConstants, FakeBusConstants
from app.schemas import BusRequest, ConductorRequest, MonitorRequest


class FakeBus:
    """Invents buses, for the companies that are registered from a school."""

    @staticmethod
    def create() -> BusRequest:
        """Return the random data of an invented bus, its conductor and its monitor."""
        conductor_document, monitor_document = FakeBus.two_documents()
        return BusRequest(
            plate=FakeBus.plate(),
            model=random.choice(FakeBusConstants.MODELS),
            color=random.choice(BusConstants.COLORS),
            conductor=ConductorRequest(
                name=FakeBus.full_name(),
                document=conductor_document,
                phone=FakeBus.phone(),
                license_number=FakeBus.license_number(),
            ),
            monitor=MonitorRequest(
                name=FakeBus.full_name(),
                document=monitor_document,
                phone=FakeBus.phone(),
            ),
        )

    @staticmethod
    def plate() -> str:
        """Return a plate, such as "KLM 482"."""
        letters = "".join(
            random.choices(
                string.ascii_uppercase, k=FakeBusConstants.PLATE_LETTER_COUNT
            )
        )
        return f"{letters} {FakeBus.digits(FakeBusConstants.PLATE_DIGIT_COUNT)}"

    @staticmethod
    def full_name() -> str:
        """Return a first name and a last name."""
        first_name = random.choice(FakeBusConstants.FIRST_NAMES)
        last_name = random.choice(FakeBusConstants.LAST_NAMES)
        return f"{first_name} {last_name}"

    @staticmethod
    def two_documents() -> list[str]:
        """Return two documents that are always different."""
        digit_count = FakeBusConstants.DOCUMENT_DIGIT_COUNT
        return [
            f"{FakeBusConstants.DOCUMENT_PREFIX}{number:0{digit_count}}"
            for number in random.sample(range(10**digit_count), 2)
        ]

    @staticmethod
    def phone() -> str:
        """Return a phone, such as "300 555 0142"."""
        digits = FakeBus.digits(FakeBusConstants.PHONE_DIGIT_COUNT)
        return f"{FakeBusConstants.PHONE_PREFIX}{digits}"

    @staticmethod
    def license_number() -> str:
        """Return a license number, such as "LC-405172"."""
        digits = FakeBus.digits(FakeBusConstants.LICENSE_DIGIT_COUNT)
        return f"{FakeBusConstants.LICENSE_PREFIX}{digits}"

    @staticmethod
    def digits(count: int) -> str:
        """Return that many random digits."""
        return "".join(random.choices(string.digits, k=count))
