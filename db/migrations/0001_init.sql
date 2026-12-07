-- AuraBio initial schema.
-- One profile per Clerk user, with everything a public page needs hung off it.
-- Apply with `npm run db:migrate` (see db/README.md).

create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null,
  username text,
  display_name text not null default '',
  bio text,
  category text,
  avatar_url text,
  onboarding_completed_at timestamptz,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_category_check check (
    category is null or category in (
      'developer',
      'designer',
      'content-creator',
      'gamer',
      'student',
      'photographer',
      'other'
    )
  ),
  constraint profiles_username_format_check check (
    username is null or username ~ '^[a-z][a-z0-9_-]{2,19}$'
  )
);

create unique index if not exists profiles_clerk_user_id_key
  on profiles (clerk_user_id);

create unique index if not exists profiles_username_key
  on profiles (lower(username))
  where username is not null;

create index if not exists profiles_published_idx
  on profiles (is_published, created_at desc);

create table if not exists profile_sections (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  kind text not null,
  title text,
  body text,
  position integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profile_sections_profile_idx
  on profile_sections (profile_id, position);

create table if not exists social_links (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  platform text not null,
  url text not null,
  label text,
  position integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists social_links_profile_platform_key
  on social_links (profile_id, platform);

create index if not exists social_links_profile_idx
  on social_links (profile_id, position);

create table if not exists profile_themes (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references profiles (id) on delete cascade,
  preset text not null default 'noir',
  accent text not null default '#ffffff',
  font text not null default 'sans',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists profile_widgets (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  kind text not null,
  config jsonb not null default '{}'::jsonb,
  position integer not null default 0,
  is_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profile_widgets_profile_idx
  on profile_widgets (profile_id, position);

create table if not exists profile_domains (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  hostname text not null,
  verification_token text,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists profile_domains_hostname_key
  on profile_domains (lower(hostname));

create index if not exists profile_domains_profile_idx
  on profile_domains (profile_id);

create table if not exists profile_analytics (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  day date not null,
  views integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profile_analytics_views_check check (views >= 0)
);

create unique index if not exists profile_analytics_profile_day_key
  on profile_analytics (profile_id, day);

create table if not exists integrations (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  provider text not null,
  status text not null default 'disconnected',
  external_account_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint integrations_status_check check (
    status in ('connected', 'disconnected', 'error')
  )
);

create unique index if not exists integrations_profile_provider_key
  on integrations (profile_id, provider);

create table if not exists media_assets (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  storage_key text not null unique,
  kind text not null default 'image',
  mime_type text,
  byte_size bigint,
  width integer,
  height integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint media_assets_byte_size_check check (byte_size is null or byte_size >= 0)
);

create index if not exists media_assets_profile_idx
  on media_assets (profile_id);
