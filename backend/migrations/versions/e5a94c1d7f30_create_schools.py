"""create schools and their companies

Revision ID: e5a94c1d7f30
Revises: c3d81f6b2e47
Create Date: 2026-12-25 12:00:00.000000

"""

import sqlalchemy as sa
from alembic import op

revision = 'e5a94c1d7f30'
down_revision = 'c3d81f6b2e47'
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
    """Create the schools and school_company tables."""
    op.create_table(
        "schools",
        sa.Column("id", ID_TYPE, primary_key=True),
        sa.Column("name", sa.String(100), nullable=False),
        *date_columns(),
    )
    # Two schools cannot have the same name, ignoring capital letters.
    op.create_index(
        "uq_schools_lower_name", "schools", [sa.text("lower(name)")], unique=True
    )
    op.create_table(
        "school_company",
        sa.Column("id", ID_TYPE, primary_key=True),
        sa.Column("school_id", ID_TYPE, sa.ForeignKey("schools.id"), nullable=False),
        sa.Column(
            "company_id", ID_TYPE, sa.ForeignKey("companies.id"), nullable=False
        ),
        *date_columns(),
        # The same company is only once in a school.
        sa.UniqueConstraint(
            "school_id", "company_id", name="uq_school_company_school_id_company_id"
        ),
    )


def downgrade() -> None:
    """Drop the school_company and schools tables."""
    op.drop_table("school_company")
    op.drop_index("uq_schools_lower_name", table_name="schools")
    op.drop_table("schools")
