-- AuraBio profile editor support.
-- Adds the fields the dashboard, profile management and editor need without
-- rewriting the initial schema.

alter table profiles add column if not exists banner_url text;
alter table profiles add column if not exists headline text;
alter table profiles add column if not exists is_visible boolean not null default true;
alter table profiles add column if not exists published_at timestamptz;

alter table profile_themes add column if not exists background text not null default 'noir';
alter table profile_themes add column if not exists effects jsonb not null default '{}'::jsonb;

create index if not exists profile_sections_profile_visible_idx
  on profile_sections (profile_id, is_visible, position);

create index if not exists profile_widgets_profile_enabled_idx
  on profile_widgets (profile_id, is_enabled, position);
