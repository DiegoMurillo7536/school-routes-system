"""make parent documents unique

Revision ID: d2f95b7c1e84
Revises: a7e2d40b6c93
Create Date: 2026-12-29 19:00:00.000000

"""

from alembic import op

revision = "d2f95b7c1e84"
down_revision = "a7e2d40b6c93"
branch_labels = None
depends_on = None


def upgrade() -> None:
    """Keep two parents from having the same document."""
    op.create_index("uq_parents_document", "parents", ["document"], unique=True)


def downgrade() -> None:
    """Let parents have the same document again."""
    op.drop_index("uq_parents_document", table_name="parents")
