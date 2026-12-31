from typing import Any

import pytest
from pydantic import BaseModel

from tests.bus_support import BusSupport
from tests.constants import (
    CompanyStudentConstants,
    SchoolChoiceConstants,
    StudentConstants,
)
from tests.database_support import PostgresDatabase
from tests.school_choice_support import SchoolChoiceSupport
from tests.school_support import SchoolSupport


class SavedCompany(BaseModel):
    """The ids of a company with its school and bus, and of others not its own."""

    company_id: int
    other_company_id: int
    school_id: int
    unlinked_school_id: int
    bus_id: int
    other_bus_id: int
    unknown_id: int = CompanyStudentConstants.UNKNOWN_ID

    def body(self, student: dict[str, Any]) -> dict[str, Any]:
        """Return a valid request body that seats student in the bus."""
        return {"school_id": self.school_id, "bus_id": self.bus_id, **student}


class CompanyStudentSupport:
    """Saved data and expected answers shared by the company student tests."""

    @staticmethod
    def save_company() -> SavedCompany:
        """Save, through the API, a company with one school and one bus, and others.

        The school also works with the other company, so only the bus of that one
        is wrong. The ids of the company, its school and its bus are different.
        """
        other_company_id, company_id, third_company_id = (
            SchoolSupport.register_companies()
        )
        name, unlinked_name = StudentConstants.SCHOOL_NAMES
        school_id = SchoolChoiceSupport.create_school(
            name, [other_company_id, company_id]
        )
        unlinked_school_id = SchoolChoiceSupport.create_school(
            unlinked_name, [third_company_id]
        )
        other_bus, third_bus = BusSupport.different_buses(2)
        other_bus_id = BusSupport.save(other_company_id, other_bus)["id"]
        BusSupport.save(third_company_id, third_bus)
        return SavedCompany(
            company_id=company_id,
            other_company_id=other_company_id,
            school_id=school_id,
            unlinked_school_id=unlinked_school_id,
            bus_id=BusSupport.save(company_id, BusSupport.bus())["id"],
            other_bus_id=other_bus_id,
        )

    @staticmethod
    def seat(
        database: PostgresDatabase,
        school_id: int,
        bus_id: int,
        student: dict[str, Any],
    ) -> int:
        """Save a dated student straight in database, in the bus, and return its id."""
        with database.connect() as connection:
            column = connection.execute(
                "SELECT FROM information_schema.columns "
                "WHERE table_name = 'students' AND column_name = 'bus_id'"
            ).fetchone()
        assert column is not None, "the students have no bus_id column"
        seated = {**student, "student": {**student["student"], "bus_id": bus_id}}
        (student_id,) = SchoolChoiceSupport.save_students(database, school_id, [seated])
        return student_id

    @staticmethod
    def listed_student(
        position: int, student_id: int, school_name: str, bus: dict[str, Any]
    ) -> dict[str, Any]:
        """Return the student at position of DATED_STUDENTS as a company lists it."""
        return {
            **SchoolChoiceSupport.listed_student(position, student_id),
            "school": {"name": school_name},
            "bus": {"plate": bus["plate"], "color": bus["color"]},
        }

    @staticmethod
    def rejected_choices() -> list[Any]:
        """Return a test case for each company, school and bus that do not match.

        The first three values are the fields of SavedCompany to send.
        """
        school = CompanyStudentConstants.SCHOOL_REJECTED_ANSWER
        bus = CompanyStudentConstants.BUS_REJECTED_ANSWER
        return [
            pytest.param(
                "company_id", "unlinked_school_id", "bus_id", school, id="other-school"
            ),
            pytest.param(
                "company_id", "unknown_id", "bus_id", school, id="unknown-school"
            ),
            pytest.param(
                "unknown_id", "school_id", "bus_id", school, id="unknown-company"
            ),
            pytest.param(
                "company_id",
                "unlinked_school_id",
                "other_bus_id",
                school,
                id="school-before-bus",
            ),
            pytest.param(
                "company_id", "school_id", "other_bus_id", bus, id="other-bus"
            ),
            pytest.param(
                "company_id", "school_id", "unknown_id", bus, id="unknown-bus"
            ),
        ]

    @staticmethod
    def invalid_ids() -> list[Any]:
        """Return a test case for each id to choose with each value it must reject.

        The second value has what to send in place of the id, or nothing at all.
        """
        return [
            pytest.param(field, sent, id=f"{field}-{reason}")
            for field in ("school_id", "bus_id")
            for reason, sent in (
                ("missing", {}),
                ("null", {field: None}),
                ("text", {field: "abc"}),
                ("too-big", {field: CompanyStudentConstants.TOO_BIG_ID}),
            )
        ]

    @staticmethod
    def dated_unseated_student() -> dict[str, Any]:
        """Return the student that has no bus, newer than all the others."""
        return {
            "student": {**StudentConstants.STUDENT},
            "parent": {**StudentConstants.PARENT},
            "created_at": CompanyStudentConstants.UNSEATED_CREATED_AT,
        }

    @staticmethod
    def assert_private(text: str, *students: dict[str, Any]) -> None:
        """Assert that text has no name, document or phone of students or parents."""
        leaked = [
            value
            for saved in students
            for value in (
                saved["student"]["name"],
                saved["student"]["document"],
                *saved["parent"].values(),
            )
            if value in text
        ]
        assert leaked == [], "the text contains the data of a student or a parent"

    @staticmethod
    def all_dated_students() -> list[dict[str, Any]]:
        """Return every student that the test of the list saves."""
        return [
            *SchoolChoiceConstants.DATED_STUDENTS,
            SchoolChoiceConstants.OTHER_SCHOOL_STUDENT,
            CompanyStudentSupport.dated_unseated_student(),
        ]
