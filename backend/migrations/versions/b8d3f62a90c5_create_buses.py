"""create buses, their conductors and their monitors

Revision ID: b8d3f62a90c5
Revises: e5a94c1d7f30
Create Date: 2026-12-28 12:00:00.000000

"""

import sqlalchemy as sa
from alembic import op

revision = "b8d3f62a90c5"
down_revision = "e5a94c1d7f30"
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


def crew_columns() -> list[sa.Column]:
    """Return new columns for the data that conductors and monitors share."""
    return [
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("document", sa.String(20), nullable=False),
        sa.Column("phone", sa.String(20), nullable=False),
    ]


def upgrade() -> None:
    """Create the conductors, monitors and buses tables."""
    op.create_table(
        "conductors",
        sa.Column("id", ID_TYPE, primary_key=True),
        *crew_columns(),
        sa.Column("license_number", sa.String(20), nullable=False),
        *date_columns(),
    )
    # Two conductors cannot have the same document.
    op.create_index("uq_conductors_document", "conductors", ["document"], unique=True)
    op.create_table(
        "monitors",
        sa.Column("id", ID_TYPE, primary_key=True),
        *crew_columns(),
        *date_columns(),
    )
    # Two monitors cannot have the same document.
    op.create_index("uq_monitors_document", "monitors", ["document"], unique=True)
    op.create_table(
        "buses",
        sa.Column("id", ID_TYPE, primary_key=True),
        sa.Column(
            "company_id",
            ID_TYPE,
            sa.ForeignKey("companies.id", name="fk_buses_company_id"),
            nullable=False,
        ),
        sa.Column("plate", sa.String(10), nullable=False),
        sa.Column("model", sa.String(100), nullable=False),
        sa.Column("color", sa.String(10), nullable=False),
        sa.Column(
            "conductor_id", ID_TYPE, sa.ForeignKey("conductors.id"), nullable=False
        ),
        sa.Column("monitor_id", ID_TYPE, sa.ForeignKey("monitors.id"), nullable=False),
        *date_columns(),
        # Each conductor and each monitor is in only one bus.
        sa.UniqueConstraint("conductor_id", name="uq_buses_conductor_id"),
        sa.UniqueConstraint("monitor_id", name="uq_buses_monitor_id"),
    )
    # Two buses cannot have the same plate, ignoring capital letters and spaces.
    op.create_index(
        "uq_buses_plate",
        "buses",
        [sa.text(r"lower(regexp_replace(plate, '\s', '', 'g'))")],
        unique=True,
    )


def downgrade() -> None:
    """Drop the buses, monitors and conductors tables."""
    op.drop_index("uq_buses_plate", table_name="buses")
    op.drop_table("buses")
    op.drop_index("uq_monitors_document", table_name="monitors")
    op.drop_table("monitors")
    op.drop_index("uq_conductors_document", table_name="conductors")
    op.drop_table("conductors")
