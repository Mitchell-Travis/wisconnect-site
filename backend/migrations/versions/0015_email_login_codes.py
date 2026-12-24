"""One active email login challenge per existing account."""
from alembic import op
import sqlalchemy as sa

revision = "0015_email_login_codes"
down_revision = "0014_invite_roles_inbox"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table("email_login_codes",
        sa.Column("challenge_hash", sa.String(64), primary_key=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True),
        sa.Column("code_hash", sa.String(64), nullable=False),
        sa.Column("attempts", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("attempts BETWEEN 0 AND 5", name="email_login_code_attempts"))


def downgrade():
    if op.get_bind().execute(sa.text("SELECT 1 FROM email_login_codes LIMIT 1")).first():
        raise RuntimeError("Login challenges exist; keep the compatible schema when rolling back application code.")
    op.drop_table("email_login_codes")
