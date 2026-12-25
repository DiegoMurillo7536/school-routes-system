from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints

from app.constants import CompanyConstants

# A text that must have something left once its outer spaces are removed.
RequiredText = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True, min_length=CompanyConstants.TEXT_MIN_LENGTH
    ),
]


class AdministratorRequest(BaseModel):
    """The administrator sent when registering a company."""

    name: RequiredText = Field(max_length=CompanyConstants.NAME_MAX_LENGTH)
    role: RequiredText = Field(max_length=CompanyConstants.ROLE_MAX_LENGTH)


class CompanyRequest(BaseModel):
    """The company to register, with its administrator."""

    name: RequiredText = Field(max_length=CompanyConstants.NAME_MAX_LENGTH)
    address: RequiredText = Field(max_length=CompanyConstants.ADDRESS_MAX_LENGTH)
    administrator: AdministratorRequest


class CompanyResponse(BaseModel):
    """The registered company."""

    id: int
    name: str


class AdministratorResponse(BaseModel):
    """The administrator of a listed company."""

    name: str
    role: str


class CompanyDetailsResponse(BaseModel):
    """A listed company, with its administrator."""

    id: int
    name: str
    address: str
    created_at: datetime
    # The request logger hides this key, because it holds personal data.
    administrator: AdministratorResponse


class SchoolRequest(BaseModel):
    """The school to save, with the ids of its companies."""

    name: RequiredText
    company_ids: list[int]


class SchoolResponse(BaseModel):
    """The saved school."""

    id: int
    name: str
