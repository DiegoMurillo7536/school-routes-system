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
