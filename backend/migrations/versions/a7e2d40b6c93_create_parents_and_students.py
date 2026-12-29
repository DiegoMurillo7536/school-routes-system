"""create parents and students

Revision ID: a7e2d40b6c93
Revises: f4c27a9e5b18
Create Date: 2026-12-29 15:00:00.000000

"""

import sqlalchemy as sa
from alembic import op

revision = "a7e2d40b6c93"
down_revision = "f4c27a9e5b18"
branch_labels = None
depends_on = None

ID_TYPE = sa.BigInteger()


def date_columns() -> list[sa.Column]:
    """Return new created_at and updated_at columns, filled in by the database."""
    return [
        sa.Column(
            name,
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        )
        for name in ("created_at", "updated_at")
    ]


def upgrade() -> None:
    """Create the parents and students tables."""
    op.create_table(
        "parents",
        sa.Column("id", ID_TYPE, primary_key=True),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("phone", sa.String(20), nullable=False),
        sa.Column("document", sa.String(20), nullable=False),
        *date_columns(),
    )
    op.create_table(
        "students",
        sa.Column("id", ID_TYPE, primary_key=True),
        sa.Column(
            "school_id",
            ID_TYPE,
            sa.ForeignKey("schools.id", name="fk_students_school_id"),
            nullable=False,
        ),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("document", sa.String(20), nullable=False),
        sa.Column("course", sa.String(20), nullable=False),
        sa.Column("shift", sa.String(10), nullable=False),
        sa.Column("parent_id", ID_TYPE, sa.ForeignKey("parents.id"), nullable=False),
        *date_columns(),
    )


def downgrade() -> None:
    """Drop the students and parents tables."""
    op.drop_table("students")
    op.drop_table("parents")
