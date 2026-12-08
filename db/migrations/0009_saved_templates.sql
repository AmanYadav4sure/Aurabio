-- Private template designs and per-account library state.
create table if not exists saved_profile_templates (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  name text not null,
  theme jsonb not null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint saved_profile_templates_name_check check (char_length(name) between 2 and 50),
  constraint saved_profile_templates_theme_check check (jsonb_typeof(theme) = 'object')
);

create unique index if not exists saved_profile_templates_name_key
  on saved_profile_templates (profile_id, lower(name)) where deleted_at is null;

create index if not exists saved_profile_templates_profile_idx
  on saved_profile_templates (profile_id, created_at desc) where deleted_at is null;

create table if not exists profile_template_activity (
  profile_id uuid not null references profiles (id) on delete cascade,
  template_id text not null,
  is_favorite boolean not null default false,
  last_used_at timestamptz,
  primary key (profile_id, template_id),
  constraint profile_template_activity_id_check check (char_length(template_id) between 1 and 80)
);
