from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, Field, StringConstraints, field_validator

from app.constants import (
    ApiConstants,
    BusConstants,
    CompanyConstants,
    SchoolConstants,
    StudentConstants,
)

# A text that must have something left once its outer spaces are removed.
RequiredText = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=ApiConstants.TEXT_MIN_LENGTH),
]

# An id that a saved row can have, so the database can always look it up.
SavedId = Annotated[
    int,
    Field(ge=ApiConstants.ID_MIN, le=ApiConstants.ID_MAX),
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
    # Whether to also save an invented bus for the company.
    with_bus: bool = False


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


class SchoolCompaniesRequest(BaseModel):
    """The ids of the companies that a school works with."""

    company_ids: list[SavedId] = Field(min_length=SchoolConstants.MIN_COMPANIES)

    @field_validator("company_ids")
    @classmethod
    def reject_repeated_companies(cls, company_ids: list[int]) -> list[int]:
        """Return company_ids, raising ValueError if one is repeated."""
        if len(set(company_ids)) < len(company_ids):
            raise ValueError(SchoolConstants.REPEATED_COMPANY_MESSAGE)
        return company_ids


class SchoolRequest(SchoolCompaniesRequest):
    """The school to save, with the ids of its companies."""

    name: RequiredText = Field(max_length=SchoolConstants.NAME_MAX_LENGTH)


class SchoolResponse(BaseModel):
    """The saved school."""

    id: int
    name: str


class SchoolCompanyResponse(BaseModel):
    """A company that a school works with."""

    id: int
    name: str
    address: str


class SchoolDetailsResponse(BaseModel):
    """A listed school, with its companies and how many students it has."""

    id: int
    name: str
    created_at: datetime
    companies: list[SchoolCompanyResponse]
    student_count: int


class CrewMemberRequest(BaseModel):
    """The data that every person who works in a bus has."""

    name: RequiredText = Field(max_length=BusConstants.NAME_MAX_LENGTH)
    document: RequiredText = Field(max_length=BusConstants.DOCUMENT_MAX_LENGTH)
    phone: RequiredText = Field(max_length=BusConstants.PHONE_MAX_LENGTH)


class ConductorRequest(CrewMemberRequest):
    """The conductor sent when saving a bus."""

    license_number: RequiredText = Field(
        max_length=BusConstants.LICENSE_NUMBER_MAX_LENGTH
    )


class MonitorRequest(CrewMemberRequest):
    """The monitor sent when saving a bus."""


class BusRequest(BaseModel):
    """The bus to save, with its conductor and its monitor."""

    plate: RequiredText = Field(max_length=BusConstants.PLATE_MAX_LENGTH)
    model: RequiredText = Field(max_length=BusConstants.MODEL_MAX_LENGTH)
    color: Literal[BusConstants.COLORS]
    # The request logger hides these two keys, because they hold personal data.
    conductor: ConductorRequest
    monitor: MonitorRequest


class CrewMemberResponse(BaseModel):
    """The conductor or the monitor of a saved bus, without their private data."""

    name: str


class BusResponse(BaseModel):
    """The saved bus, with its conductor and its monitor."""

    id: int
    plate: str
    model: str
    color: str
    # The request logger hides these two keys, because they hold personal data.
    conductor: CrewMemberResponse
    monitor: CrewMemberResponse


class StudentDataRequest(BaseModel):
    """The data of the student to save."""

    name: RequiredText = Field(max_length=StudentConstants.NAME_MAX_LENGTH)
    document: RequiredText = Field(max_length=StudentConstants.DOCUMENT_MAX_LENGTH)
    course: RequiredText = Field(max_length=StudentConstants.COURSE_MAX_LENGTH)
    shift: Literal[StudentConstants.SHIFTS]


class ParentRequest(BaseModel):
    """The parent sent when saving a student."""

    name: RequiredText = Field(max_length=StudentConstants.NAME_MAX_LENGTH)
    phone: RequiredText = Field(max_length=StudentConstants.PHONE_MAX_LENGTH)
    document: RequiredText = Field(max_length=StudentConstants.DOCUMENT_MAX_LENGTH)


class StudentRequest(BaseModel):
    """The student to save, with its parent."""

    # The request logger hides these two keys, because they hold personal data.
    student: StudentDataRequest
    parent: ParentRequest


class StudentResponse(BaseModel):
    """The saved student, without the private data."""

    id: int


class StudentDataResponse(BaseModel):
    """The data of a listed student, without the document."""

    name: str
    course: str
    shift: str


class ParentResponse(BaseModel):
    """The parent of a listed student, without the document and the phone."""

    name: str


class StudentDetailsResponse(BaseModel):
    """A listed student, with its parent."""

    id: int
    # The request logger hides these two keys, because they hold personal data.
    student: StudentDataResponse
    parent: ParentResponse


class CompanyStudentRequest(StudentRequest):
    """The student that a company registers, with its school and its bus."""

    school_id: SavedId
    bus_id: SavedId


class StudentSchoolResponse(BaseModel):
    """The school of a student listed by a company."""

    name: str


class StudentBusResponse(BaseModel):
    """The bus where a student has a seat."""

    plate: str
    color: str


class CompanyStudentResponse(StudentDetailsResponse):
    """A student listed by a company, with its school and its bus."""

    school: StudentSchoolResponse
    bus: StudentBusResponse
