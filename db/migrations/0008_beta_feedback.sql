-- Prompt 49: closed-beta feedback, basic onboarding analytics and a review
-- surface for administrators. No contact details are collected; a signed-in
-- reporter is linked by Clerk ID and everything cascades with the profile.

create table if not exists beta_feedback (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles (id) on delete set null,
  clerk_user_id text,
  category text not null default 'other',
  message text not null,
  page_path text,
  status text not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint beta_feedback_category_check
    check (category in ('bug', 'idea', 'other')),
  constraint beta_feedback_status_check
    check (status in ('new', 'reviewing', 'resolved')),
  constraint beta_feedback_message_length_check
    check (char_length(message) between 10 and 2000)
);

create index if not exists beta_feedback_status_idx
  on beta_feedback (status, created_at desc);

create table if not exists product_events (
  id uuid primary key default gen_random_uuid(),
  event text not null,
  profile_id uuid references profiles (id) on delete set null,
  clerk_user_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint product_events_name_check
    check (event in (
      'onboarding_completed',
      'profile_published',
      'profile_shared',
      'feedback_submitted'
    ))
);

create index if not exists product_events_event_idx
  on product_events (event, created_at desc);

create index if not exists product_events_created_idx
  on product_events (created_at desc);
