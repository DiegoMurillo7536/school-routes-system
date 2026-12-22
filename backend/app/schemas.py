from pydantic import BaseModel, ConfigDict


class AdministratorRequest(BaseModel):
    """The administrator sent when registering a company."""

    model_config = ConfigDict(str_strip_whitespace=True)

    name: str
    role: str


class CompanyRequest(BaseModel):
    """The company to register, with its administrator."""

    model_config = ConfigDict(str_strip_whitespace=True)

    name: str
    address: str
    administrator: AdministratorRequest


class CompanyResponse(BaseModel):
    """The registered company."""

    id: int
    name: str
