"""give a bus to the companies without buses

Revision ID: f4c27a9e5b18
Revises: b8d3f62a90c5
Create Date: 2026-12-29 12:00:00.000000

"""

import random
import string
from collections.abc import Callable

import sqlalchemy as sa
from alembic import op

revision = "f4c27a9e5b18"
down_revision = "b8d3f62a90c5"
branch_labels = None
depends_on = None

# The invented data is a copy of that of the app, which can change later.
MODELS = (
    "Chevrolet NKR 2022",
    "Chevrolet NPR 2019",
    "Hino FC 2020",
    "Hino Dutro 2023",
    "Mercedes-Benz LO 916 2021",
    "Volkswagen 9.160 2018",
    "Nissan Urvan 2024",
    "Renault Master 2022",
)
COLORS = ("yellow", "white", "blue", "green", "orange")
FIRST_NAMES = (
    "Adriana",
    "Andrés",
    "Camila",
    "Germán",
    "Julián",
    "Lucía",
    "Mateo",
    "Mónica",
    "Nicolás",
    "Sebastián",
    "Sofía",
    "Valentina",
)
LAST_NAMES = (
    "Cárdenas",
    "Gómez",
    "Herrera",
    "Martínez",
    "Molina",
    "Muñoz",
    "Ospina",
    "Peña",
    "Quintero",
    "Ramírez",
    "Rodríguez",
    "Vélez",
)

COMPANIES = sa.table("companies", sa.column("id", sa.BigInteger()))
CONDUCTORS = sa.table(
    "conductors",
    sa.column("id", sa.BigInteger()),
    sa.column("name", sa.String()),
    sa.column("document", sa.String()),
    sa.column("phone", sa.String()),
    sa.column("license_number", sa.String()),
)
MONITORS = sa.table(
    "monitors",
    sa.column("id", sa.BigInteger()),
    sa.column("name", sa.String()),
    sa.column("document", sa.String()),
    sa.column("phone", sa.String()),
)
BUSES = sa.table(
    "buses",
    sa.column("company_id", sa.BigInteger()),
    sa.column("plate", sa.String()),
    sa.column("model", sa.String()),
    sa.column("color", sa.String()),
    sa.column("conductor_id", sa.BigInteger()),
    sa.column("monitor_id", sa.BigInteger()),
)


def digits(count: int) -> str:
    """Return that many random digits."""
    return "".join(random.choices(string.digits, k=count))


def invented_plate() -> str:
    """Return a plate, such as "KLM 482"."""
    letters = "".join(random.choices(string.ascii_uppercase, k=3))
    return f"{letters} {digits(3)}"


def invented_document() -> str:
    """Return a document that belongs to nobody, because no real one starts with 99."""
    return f"99{digits(8)}"


def invented_person(document: str) -> dict[str, str]:
    """Return the data that conductors and monitors share, with that document."""
    return {
        "name": f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}",
        "document": document,
        "phone": f"300 555 {digits(4)}",
    }


def free_values(count: int, taken: set[str], invent: Callable[[], str]) -> list[str]:
    """Return that many invented values, all different and none of them in taken.

    The values of taken are in lowercase and without spaces.
    """
    used = set(taken)
    values = []
    while len(values) < count:
        value = invent()
        compared = value.replace(" ", "").lower()
        if compared not in used:
            used.add(compared)
            values.append(value)
    return values


def insert_crew(table: sa.TableClause, people: list[dict[str, str]]) -> dict[str, int]:
    """Save the people in table and return their ids by their document."""
    rows = op.get_bind().execute(
        sa.insert(table).returning(table.c.document, table.c.id), people
    )
    return {document: person_id for document, person_id in rows}


def upgrade() -> None:
    """Save an invented bus, with its crew, for each company that has no buses."""
    connection = op.get_bind()
    company_ids = connection.scalars(
        sa.select(COMPANIES.c.id)
        .where(~sa.exists().where(BUSES.c.company_id == COMPANIES.c.id))
        .order_by(COMPANIES.c.id)
    ).all()
    # Without rows, the inserts would try to save one with no data.
    if not company_ids:
        return
    # Compared as uq_buses_plate does, ignoring capital letters and spaces.
    taken_plates = connection.scalars(
        sa.select(sa.func.lower(sa.func.regexp_replace(BUSES.c.plate, r"\s", "", "g")))
    )
    taken_documents = connection.scalars(
        sa.union(sa.select(CONDUCTORS.c.document), sa.select(MONITORS.c.document))
    )
    count = len(company_ids)
    plates = free_values(count, set(taken_plates), invented_plate)
    documents = free_values(2 * count, set(taken_documents), invented_document)
    conductor_documents, monitor_documents = documents[:count], documents[count:]
    conductor_ids = insert_crew(
        CONDUCTORS,
        [
            {**invented_person(document), "license_number": f"LC-{digits(6)}"}
            for document in conductor_documents
        ],
    )
    monitor_ids = insert_crew(
        MONITORS, [invented_person(document) for document in monitor_documents]
    )
    op.bulk_insert(
        BUSES,
        [
            {
                "company_id": company_id,
                "plate": plate,
                "model": random.choice(MODELS),
                "color": random.choice(COLORS),
                "conductor_id": conductor_ids[conductor_document],
                "monitor_id": monitor_ids[monitor_document],
            }
            for company_id, plate, conductor_document, monitor_document in zip(
                company_ids, plates, conductor_documents, monitor_documents, strict=True
            )
        ],
    )


def downgrade() -> None:
    """Remove nothing.

    The invented buses cannot be told apart from the ones a visitor saved.
    """
