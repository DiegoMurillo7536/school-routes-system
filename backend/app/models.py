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

from app.constants import CompanyConstants, SchoolConstants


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
