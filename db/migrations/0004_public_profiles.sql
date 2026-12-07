-- Prompt 30: keep retired usernames pointing at their profile so old links
-- keep working after a rename. One row per superseded handle.

create table if not exists username_history (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  username text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists username_history_username_key
  on username_history (lower(username));

create index if not exists username_history_profile_idx
  on username_history (profile_id);
