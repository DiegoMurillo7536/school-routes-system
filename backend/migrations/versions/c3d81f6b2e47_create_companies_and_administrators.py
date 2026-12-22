"""create companies and administrators

Revision ID: c3d81f6b2e47
Revises: aa5206a3a4fc
Create Date: 2026-12-22 12:00:00.000000

"""

import sqlalchemy as sa
from alembic import op

revision = 'c3d81f6b2e47'
down_revision = 'aa5206a3a4fc'
branch_labels = None
depends_on = None

# SQLite only autoincrements a primary key declared as INTEGER.
ID_TYPE = sa.BigInteger().with_variant(sa.Integer(), "sqlite")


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
    """Create the companies and administrators tables."""
    op.create_table(
        "companies",
        sa.Column("id", ID_TYPE, primary_key=True),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("address", sa.String(200), nullable=False),
        *date_columns(),
    )
    # Two companies cannot have the same name, ignoring capital letters.
    op.create_index(
        "uq_companies_lower_name", "companies", [sa.text("lower(name)")], unique=True
    )
    op.create_table(
        "administrators",
        sa.Column("id", ID_TYPE, primary_key=True),
        sa.Column(
            "company_id", ID_TYPE, sa.ForeignKey("companies.id"), nullable=False
        ),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("role", sa.String(100), nullable=False),
        *date_columns(),
    )


def downgrade() -> None:
    """Drop the administrators and companies tables."""
    op.drop_table("administrators")
    op.drop_index("uq_companies_lower_name", table_name="companies")
    op.drop_table("companies")
