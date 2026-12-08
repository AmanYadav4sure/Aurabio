-- Prompt 27: publish an immutable snapshot of the profile document.
--
-- The editor autosaves straight into the live rows, so public pages read this
-- snapshot instead. Draft edits never reach visitors until the owner publishes
-- again. One row per profile; unpublishing keeps the snapshot but the profile
-- stops resolving because is_published is false.

create table if not exists profile_publications (
  profile_id uuid primary key references profiles (id) on delete cascade,
  document jsonb not null,
  published_at timestamptz not null default now()
);

create index if not exists profile_publications_published_idx
  on profile_publications (published_at desc);
