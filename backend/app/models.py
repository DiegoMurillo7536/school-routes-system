from datetime import UTC, datetime

from sqlalchemy import (
    BigInteger,
    DateTime,
    ForeignKey,
    Index,
    String,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

from app.constants import (
    BusConstants,
    CompanyConstants,
    SchoolConstants,
    StudentConstants,
)


class Base(DeclarativeBase):
    """The base of every table, with its id and its dates."""

    type_annotation_map = {int: BigInteger}

    id: Mapped[int] = mapped_column(primary_key=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=lambda: datetime.now(UTC),
    )


class Company(Base):
    """A company that uses the system."""

    __tablename__ = "companies"

    name: Mapped[str] = mapped_column(String(CompanyConstants.NAME_MAX_LENGTH))
    address: Mapped[str] = mapped_column(String(CompanyConstants.ADDRESS_MAX_LENGTH))

    # Two companies cannot have the same name, ignoring capital letters.
    __table_args__ = (
        Index(CompanyConstants.UNIQUE_NAME_INDEX, func.lower(name), unique=True),
    )


class Administrator(Base):
    """A person who administers a company."""

    __tablename__ = "administrators"

    company_id: Mapped[int] = mapped_column(ForeignKey("companies.id"))
    name: Mapped[str] = mapped_column(String(CompanyConstants.NAME_MAX_LENGTH))
    role: Mapped[str] = mapped_column(String(CompanyConstants.ROLE_MAX_LENGTH))
    company: Mapped[Company] = relationship()


class School(Base):
    """A school that works with route companies."""

    __tablename__ = "schools"

    name: Mapped[str] = mapped_column(String(SchoolConstants.NAME_MAX_LENGTH))

    # Two schools cannot have the same name, ignoring capital letters.
    __table_args__ = (
        Index(SchoolConstants.UNIQUE_NAME_INDEX, func.lower(name), unique=True),
    )


class SchoolCompany(Base):
    """A link between a school and a company that works with it."""

    __tablename__ = "school_company"

    school_id: Mapped[int] = mapped_column(ForeignKey("schools.id"))
    company_id: Mapped[int] = mapped_column(ForeignKey("companies.id"))

    # The same company is only once in a school.
    __table_args__ = (
        UniqueConstraint(
            school_id, company_id, name=SchoolConstants.UNIQUE_COMPANY_CONSTRAINT
        ),
    )


class CrewMember(Base):
    """The base of the people who work in a bus."""

    __abstract__ = True

    name: Mapped[str] = mapped_column(String(BusConstants.NAME_MAX_LENGTH))
    document: Mapped[str] = mapped_column(String(BusConstants.DOCUMENT_MAX_LENGTH))
    phone: Mapped[str] = mapped_column(String(BusConstants.PHONE_MAX_LENGTH))


class Conductor(CrewMember):
    """The person who drives a bus."""

    __tablename__ = "conductors"

    license_number: Mapped[str] = mapped_column(
        String(BusConstants.LICENSE_NUMBER_MAX_LENGTH)
    )

    # Two conductors cannot have the same document.
    __table_args__ = (
        Index(BusConstants.UNIQUE_CONDUCTOR_DOCUMENT_INDEX, "document", unique=True),
    )


class Monitor(CrewMember):
    """The person who takes care of the students in a bus."""

    __tablename__ = "monitors"

    # Two monitors cannot have the same document.
    __table_args__ = (
        Index(BusConstants.UNIQUE_MONITOR_DOCUMENT_INDEX, "document", unique=True),
    )


class Bus(Base):
    """A bus of a company, with its conductor and its monitor."""

    __tablename__ = "buses"

    company_id: Mapped[int] = mapped_column(
        ForeignKey("companies.id", name=BusConstants.COMPANY_FOREIGN_KEY)
    )
    plate: Mapped[str] = mapped_column(String(BusConstants.PLATE_MAX_LENGTH))
    model: Mapped[str] = mapped_column(String(BusConstants.MODEL_MAX_LENGTH))
    color: Mapped[str] = mapped_column(String(BusConstants.COLOR_MAX_LENGTH))
    conductor_id: Mapped[int] = mapped_column(ForeignKey("conductors.id"))
    monitor_id: Mapped[int] = mapped_column(ForeignKey("monitors.id"))
    conductor: Mapped[Conductor] = relationship()
    monitor: Mapped[Monitor] = relationship()

    __table_args__ = (
        # Two buses cannot have the same plate, ignoring capital letters and spaces.
        Index(
            BusConstants.UNIQUE_PLATE_INDEX,
            func.lower(func.regexp_replace(plate, r"\s", "", "g")),
            unique=True,
        ),
        # Each conductor and each monitor is in only one bus.
        UniqueConstraint(conductor_id, name=BusConstants.UNIQUE_CONDUCTOR_CONSTRAINT),
        UniqueConstraint(monitor_id, name=BusConstants.UNIQUE_MONITOR_CONSTRAINT),
    )


class Parent(Base):
    """The person responsible for a student."""

    __tablename__ = "parents"

    name: Mapped[str] = mapped_column(String(StudentConstants.NAME_MAX_LENGTH))
    phone: Mapped[str] = mapped_column(String(StudentConstants.PHONE_MAX_LENGTH))
    document: Mapped[str] = mapped_column(String(StudentConstants.DOCUMENT_MAX_LENGTH))

    # Two parents cannot have the same document.
    __table_args__ = (
        Index(StudentConstants.UNIQUE_PARENT_DOCUMENT_INDEX, "document", unique=True),
    )


class Student(Base):
    """A student of a school, with its parent."""

    __tablename__ = "students"

    school_id: Mapped[int] = mapped_column(
        ForeignKey("schools.id", name=StudentConstants.SCHOOL_FOREIGN_KEY)
    )
    name: Mapped[str] = mapped_column(String(StudentConstants.NAME_MAX_LENGTH))
    document: Mapped[str] = mapped_column(String(StudentConstants.DOCUMENT_MAX_LENGTH))
    course: Mapped[str] = mapped_column(String(StudentConstants.COURSE_MAX_LENGTH))
    shift: Mapped[str] = mapped_column(String(StudentConstants.SHIFT_MAX_LENGTH))
    parent_id: Mapped[int] = mapped_column(ForeignKey("parents.id"))
    # Only the students registered by a company have a seat in a bus.
    bus_id: Mapped[int | None] = mapped_column(
        ForeignKey("buses.id", name=StudentConstants.BUS_FOREIGN_KEY)
    )
    parent: Mapped[Parent] = relationship()

    # Two students cannot have the same document, not even in different schools.
    __table_args__ = (
        Index(StudentConstants.UNIQUE_DOCUMENT_INDEX, "document", unique=True),
        Index(StudentConstants.BUS_INDEX, "bus_id"),
    )
