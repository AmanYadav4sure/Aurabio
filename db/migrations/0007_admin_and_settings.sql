-- Prompts 36-38: account settings, admin allowlist operations and an auditable
-- moderation workflow. Destructive admin actions are always recorded here.

alter table profiles
  add column if not exists notification_prefs jsonb not null default '{}'::jsonb;

-- Extra handles only administrators can reserve (the static list still applies).
create table if not exists reserved_usernames (
  name text primary key,
  created_at timestamptz not null default now(),
  constraint reserved_usernames_name_check check (name ~ '^[a-z][a-z0-9_-]{1,29}$')
);

create table if not exists admin_actions (
  id uuid primary key default gen_random_uuid(),
  admin_clerk_id text not null,
  admin_email text,
  action text not null,
  target_profile_id uuid references profiles (id) on delete set null,
  target_label text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists admin_actions_created_idx
  on admin_actions (created_at desc);

create index if not exists admin_actions_target_idx
  on admin_actions (target_profile_id, created_at desc);

create table if not exists moderation_events (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  admin_clerk_id text not null,
  action text not null,
  reason text,
  report_id uuid,
  created_at timestamptz not null default now()
);

create index if not exists moderation_events_profile_idx
  on moderation_events (profile_id, created_at desc);
