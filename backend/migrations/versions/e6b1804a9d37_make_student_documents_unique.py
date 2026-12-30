"""make student documents unique

Revision ID: e6b1804a9d37
Revises: d2f95b7c1e84
Create Date: 2026-12-29 19:30:00.000000

"""

from alembic import op

revision = "e6b1804a9d37"
down_revision = "d2f95b7c1e84"
branch_labels = None
depends_on = None


def upgrade() -> None:
    """Keep two students from having the same document."""
    op.create_index("uq_students_document", "students", ["document"], unique=True)


def downgrade() -> None:
    """Let students have the same document again."""
    op.drop_index("uq_students_document", table_name="students")
