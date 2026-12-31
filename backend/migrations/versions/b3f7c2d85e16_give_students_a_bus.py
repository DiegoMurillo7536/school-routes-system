"""give students a bus

Revision ID: b3f7c2d85e16
Revises: e6b1804a9d37
Create Date: 2026-12-30 12:00:00.000000

"""

import sqlalchemy as sa
from alembic import op

revision = "b3f7c2d85e16"
down_revision = "e6b1804a9d37"
branch_labels = None
depends_on = None


def upgrade() -> None:
    """Let a student have a seat in a bus. The ones already saved have none."""
    op.add_column("students", sa.Column("bus_id", sa.BigInteger(), nullable=True))
    op.create_foreign_key("fk_students_bus_id", "students", "buses", ["bus_id"], ["id"])
    op.create_index("ix_students_bus_id", "students", ["bus_id"])


def downgrade() -> None:
    """Remove the bus of every student."""
    op.drop_index("ix_students_bus_id", table_name="students")
    op.drop_constraint("fk_students_bus_id", "students", type_="foreignkey")
    op.drop_column("students", "bus_id")
