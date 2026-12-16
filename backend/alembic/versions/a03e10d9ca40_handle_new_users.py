"""handle_new_users

Revision ID: a03e10d9ca40
Revises: 329ca8eec87e
Create Date: 2026-12-05 23:02:05.956108

"""

from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = "a03e10d9ca40"
down_revision: Union[str, Sequence[str], None] = "329ca8eec87e"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        """
        create or replace function public.handle_new_user()
        returns trigger
        language plpgsql
        security definer
        set search_path = public
        as $$
        declare
          extracted_name text;
        begin
          extracted_name := nullif(trim(coalesce(new.raw_user_meta_data ->> 'name', '')), '');

          insert into public.users (id, email, name)
          values (new.id, new.email, extracted_name)
          on conflict (id) do nothing;

          return new;
        end;
        $$;

        drop trigger if exists on_auth_user_created on auth.users;

        create trigger on_auth_user_created
        after insert on auth.users
        for each row
        execute function public.handle_new_user();
        """
    )


def downgrade() -> None:
    op.execute("drop trigger if exists on_auth_user_created on auth.users;")
    op.execute("drop function if exists public.handle_new_user();")
