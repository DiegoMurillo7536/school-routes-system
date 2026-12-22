from pydantic import BaseModel, ConfigDict, Field

from app.constants import CompanyConstants


class AdministratorRequest(BaseModel):
    """The administrator sent when registering a company."""

    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=CompanyConstants.NAME_MAX_LENGTH)
    role: str = Field(min_length=1, max_length=CompanyConstants.ROLE_MAX_LENGTH)


class CompanyRequest(BaseModel):
    """The company to register, with its administrator."""

    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=CompanyConstants.NAME_MAX_LENGTH)
    address: str = Field(min_length=1, max_length=CompanyConstants.ADDRESS_MAX_LENGTH)
    administrator: AdministratorRequest


class CompanyResponse(BaseModel):
    """The registered company."""

    id: int
    name: str
