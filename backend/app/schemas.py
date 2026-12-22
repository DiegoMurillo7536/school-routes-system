from pydantic import BaseModel


class AdministratorRequest(BaseModel):
    """The administrator sent when registering a company."""

    name: str
    role: str


class CompanyRequest(BaseModel):
    """The company to register, with its administrator."""

    name: str
    address: str
    administrator: AdministratorRequest


class CompanyResponse(BaseModel):
    """The registered company."""

    id: int
    name: str
