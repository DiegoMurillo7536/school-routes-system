from datetime import UTC, datetime

from sqlalchemy import (
    BigInteger,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    func,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

from app.constants import CompanyConstants


class Base(DeclarativeBase):
    """The base of every table, with its id and its dates."""

    # SQLite only autoincrements a primary key declared as INTEGER.
    type_annotation_map = {int: BigInteger().with_variant(Integer, "sqlite")}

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
