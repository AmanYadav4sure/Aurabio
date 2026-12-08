-- Prompts 33-35: privacy-conscious analytics breakdowns, discovery and
-- moderation. All new profile columns are additive with defaults so existing
-- rows keep working.

alter table profiles
  add column if not exists is_discoverable boolean not null default true,
  add column if not exists is_featured boolean not null default false,
  add column if not exists moderation_status text not null default 'active',
  add column if not exists moderation_reason text;

alter table profiles
  drop constraint if exists profiles_moderation_status_check;

alter table profiles
  add constraint profiles_moderation_status_check
    check (moderation_status in ('active', 'suspended'));

create index if not exists profiles_discovery_idx
  on profiles (is_published, is_visible, is_discoverable, published_at desc);

create index if not exists profiles_display_name_idx
  on profiles (lower(display_name));

-- Daily aggregate of views split by coarse categories only: no IP, no full
-- URL, no device fingerprint. One row per profile/day/referrer/device/country.
create table if not exists profile_traffic (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  day date not null,
  referrer text not null default 'direct',
  device text not null default 'desktop',
  country text not null default 'unknown',
  views integer not null default 0,
  constraint profile_traffic_views_check check (views >= 0)
);

create unique index if not exists profile_traffic_bucket_key
  on profile_traffic (profile_id, day, referrer, device, country);

create index if not exists profile_traffic_profile_day_idx
  on profile_traffic (profile_id, day desc);

-- Social link clicks, aggregated per day and platform.
create table if not exists profile_link_clicks (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  day date not null,
  platform text not null,
  clicks integer not null default 0,
  constraint profile_link_clicks_clicks_check check (clicks >= 0)
);

create unique index if not exists profile_link_clicks_bucket_key
  on profile_link_clicks (profile_id, day, platform);

-- Abuse reports with a small moderation workflow. Reviewing happens in the
-- admin surface (prompt 37); the model is defined here so reports are stored
-- with an auditable status from day one.
create table if not exists profile_reports (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  reporter_clerk_id text,
  reason text not null,
  details text,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profile_reports_reason_check
    check (reason in ('spam', 'impersonation', 'harassment', 'adult', 'other')),
  constraint profile_reports_status_check
    check (status in ('open', 'reviewing', 'resolved', 'dismissed'))
);

create index if not exists profile_reports_status_idx
  on profile_reports (status, created_at desc);

create index if not exists profile_reports_profile_idx
  on profile_reports (profile_id, created_at desc);
