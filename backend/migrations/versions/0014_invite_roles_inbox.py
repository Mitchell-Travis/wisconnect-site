"""Invitation access grants and per-account inquiry read state."""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "0014_invite_roles_inbox"
down_revision = "0013_official_business_websites"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("invitations", sa.Column("capabilities", postgresql.JSONB(), nullable=False, server_default=sa.text("'[]'::jsonb")))
    op.create_check_constraint("invitation_capabilities_array", "invitations", "jsonb_typeof(capabilities) = 'array'")
    op.add_column("invitations", sa.Column("role", sa.String(20), nullable=False, server_default="member"))
    op.create_check_constraint("invitation_valid_role", "invitations", "role IN ('member', 'admin') AND (role <> 'admin' OR capabilities = '[]'::jsonb)")
    op.create_table("inquiry_reads",
        sa.Column("inquiry_id", sa.Integer(), sa.ForeignKey("contact_inquiries.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("read_at", sa.DateTime(timezone=True), nullable=False))
    op.create_index("ix_inquiry_reads_user_id", "inquiry_reads", ["user_id"])


def downgrade():
    connection = op.get_bind()
    if connection.execute(sa.text("SELECT 1 FROM invitations WHERE role <> 'member' OR capabilities <> '[]'::jsonb LIMIT 1")).first():
        raise RuntimeError("Role-bearing invitations exist; restore a verified backup instead of discarding access grants.")
    if connection.execute(sa.text("SELECT 1 FROM inquiry_reads LIMIT 1")).first():
        raise RuntimeError("Inquiry read states exist; restore a verified backup instead of discarding them.")
    op.drop_table("inquiry_reads")
    op.drop_constraint("invitation_valid_role", "invitations", type_="check")
    op.drop_column("invitations", "role")
    op.drop_constraint("invitation_capabilities_array", "invitations", type_="check")
    op.drop_column("invitations", "capabilities")
