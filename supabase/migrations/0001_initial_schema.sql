-- ============================================================================
-- MANAK INSPIRE — 0001_initial_schema.sql
-- Complete PostgreSQL schema for Supabase
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.admin_role_type as enum ('super_admin', 'admin', 'moderator');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.notification_channel as enum ('in_app', 'push', 'email');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.notification_category as enum (
    'system',
    'reminder',
    'announcement',
    'community',
    'security',
    'service'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.notification_priority as enum ('low', 'normal', 'high', 'urgent');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.delivery_status as enum ('pending', 'queued', 'delivered', 'failed', 'skipped');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.content_status as enum ('draft', 'published', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.submission_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.report_status as enum ('open', 'reviewing', 'resolved', 'dismissed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.reminder_status as enum ('active', 'completed', 'snoozed', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.ticket_type as enum ('support', 'issue', 'feedback');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.ticket_status as enum ('open', 'in_progress', 'resolved', 'closed');
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------------------
-- Updated-at helper trigger function
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- User Profiles (1:1 with auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  display_name text,
  phone text,
  location text,
  bio text,
  avatar_url text,
  timezone text not null default 'UTC',
  theme_preference text not null default 'system' check (theme_preference in ('light', 'dark', 'system')),
  profile_visibility text not null default 'private' check (profile_visibility in ('private', 'community')),
  analytics_consent boolean not null default false,
  marketing_consent boolean not null default false,
  terms_accepted_at timestamptz,
  privacy_accepted_at timestamptz,
  is_suspended boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Admin Roles (RBAC)
-- ----------------------------------------------------------------------------
create table if not exists public.admin_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  role public.admin_role_type not null default 'moderator',
  granted_by uuid references auth.users (id) on delete set null,
  notes text,
  created_at timestamptz not null default timezone('utc', now())
);

-- ----------------------------------------------------------------------------
-- Content Categories
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  icon text not null default 'compass',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Discover Directory Items
-- ----------------------------------------------------------------------------
create table if not exists public.directory_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories (id) on delete set null,
  title text not null,
  slug text not null unique,
  summary text not null,
  content text not null default '',
  provider_name text not null default 'MANAK INSPIRE',
  region text not null default 'Global',
  external_url text,
  tags text[] not null default '{}',
  is_featured boolean not null default false,
  save_count integer not null default 0,
  status public.content_status not null default 'published',
  published_at timestamptz not null default timezone('utc', now()),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  search_vector tsvector generated always as (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(summary, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(provider_name, '')), 'C') ||
    setweight(to_tsvector('english', coalesce(content, '')), 'D')
  ) stored
);

create index if not exists idx_directory_search on public.directory_items using gin (search_vector);
create index if not exists idx_directory_category on public.directory_items (category_id);
create index if not exists idx_directory_status on public.directory_items (status, published_at desc);

drop trigger if exists trg_directory_items_updated_at on public.directory_items;
create trigger trg_directory_items_updated_at
  before update on public.directory_items
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Announcements
-- ----------------------------------------------------------------------------
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories (id) on delete set null,
  title text not null,
  summary text not null,
  body text not null,
  severity text not null default 'info' check (severity in ('info', 'advisory', 'important', 'maintenance')),
  is_pinned boolean not null default false,
  status public.content_status not null default 'draft',
  action_label text,
  action_url text,
  published_at timestamptz,
  expires_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_announcements_status on public.announcements (status, is_pinned desc, published_at desc);

drop trigger if exists trg_announcements_updated_at on public.announcements;
create trigger trg_announcements_updated_at
  before update on public.announcements
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Reminders
-- ----------------------------------------------------------------------------
create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  notes text not null default '',
  due_at timestamptz not null,
  repeat_rule text not null default 'none' check (repeat_rule in ('none', 'daily', 'weekly', 'monthly')),
  priority public.notification_priority not null default 'normal',
  status public.reminder_status not null default 'active',
  notify_in_app boolean not null default true,
  notify_push boolean not null default false,
  notify_email boolean not null default false,
  last_notified_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_reminders_user_due on public.reminders (user_id, status, due_at asc);

drop trigger if exists trg_reminders_updated_at on public.reminders;
create trigger trg_reminders_updated_at
  before update on public.reminders
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Saved Items (Bookmarks)
-- ----------------------------------------------------------------------------
create table if not exists public.saved_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  item_type text not null check (item_type in ('directory_item', 'announcement', 'submission')),
  item_id uuid not null,
  title text not null,
  summary text not null default '',
  url text,
  category_name text,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, item_type, item_id)
);

create index if not exists idx_saved_items_user on public.saved_items (user_id, created_at desc);

-- ----------------------------------------------------------------------------
-- Notifications (In-App + Cross-Channel Record)
-- ----------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  message text not null,
  category public.notification_category not null default 'system',
  priority public.notification_priority not null default 'normal',
  action_url text,
  metadata jsonb not null default '{}'::jsonb,
  is_read boolean not null default false,
  read_at timestamptz,
  scheduled_for timestamptz,
  sent_at timestamptz default timezone('utc', now()),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_notifications_user_created on public.notifications (user_id, created_at desc);
create index if not exists idx_notifications_user_unread on public.notifications (user_id, is_read) where is_read = false;

-- Enable Realtime on notifications table
alter publication supabase_realtime add table public.notifications;

-- ----------------------------------------------------------------------------
-- Notification Preferences (Per User)
-- ----------------------------------------------------------------------------
create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  in_app_enabled boolean not null default true,
  push_enabled boolean not null default false,
  email_enabled boolean not null default true,
  category_system boolean not null default true,
  category_reminder boolean not null default true,
  category_announcement boolean not null default true,
  category_community boolean not null default true,
  category_security boolean not null default true,
  category_service boolean not null default true,
  digest_frequency text not null default 'instant' check (digest_frequency in ('instant', 'daily', 'weekly', 'never')),
  quiet_hours_enabled boolean not null default false,
  quiet_hours_start text not null default '22:00',
  quiet_hours_end text not null default '07:00',
  push_permission_state text not null default 'default' check (push_permission_state in ('default', 'granted', 'denied')),
  consent_updated_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_notification_preferences_updated_at on public.notification_preferences;
create trigger trg_notification_preferences_updated_at
  before update on public.notification_preferences
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Browser Web Push Subscriptions
-- ----------------------------------------------------------------------------
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  is_active boolean not null default true,
  last_error text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_push_subscriptions_user on public.push_subscriptions (user_id, is_active);

drop trigger if exists trg_push_subscriptions_updated_at on public.push_subscriptions;
create trigger trg_push_subscriptions_updated_at
  before update on public.push_subscriptions
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Scheduled Notification Jobs (Admin / System Dispatch Queue)
-- ----------------------------------------------------------------------------
create table if not exists public.scheduled_notification_jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text not null,
  category public.notification_category not null default 'announcement',
  priority public.notification_priority not null default 'normal',
  action_url text,
  channels public.notification_channel[] not null default array['in_app'::public.notification_channel],
  audience_type text not null default 'all_consented' check (audience_type in ('all_consented', 'admins', 'single_user')),
  target_user_id uuid references auth.users (id) on delete set null,
  scheduled_for timestamptz not null default timezone('utc', now()),
  status text not null default 'scheduled' check (status in ('scheduled', 'processing', 'completed', 'failed', 'cancelled')),
  recipient_count integer not null default 0,
  delivered_count integer not null default 0,
  failed_count integer not null default 0,
  error_summary text,
  dispatched_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_scheduled_jobs_due on public.scheduled_notification_jobs (status, scheduled_for asc);

drop trigger if exists trg_scheduled_jobs_updated_at on public.scheduled_notification_jobs;
create trigger trg_scheduled_jobs_updated_at
  before update on public.scheduled_notification_jobs
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Notification Delivery Logs (Audit & Error Handling)
-- ----------------------------------------------------------------------------
create table if not exists public.notification_delivery_logs (
  id uuid primary key default gen_random_uuid(),
  notification_id uuid references public.notifications (id) on delete set null,
  job_id uuid references public.scheduled_notification_jobs (id) on delete set null,
  user_id uuid references auth.users (id) on delete set null,
  channel public.notification_channel not null,
  status public.delivery_status not null default 'pending',
  provider text not null default 'internal',
  recipient_ref text,
  error_message text,
  attempt_count integer not null default 1,
  delivered_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_delivery_logs_created on public.notification_delivery_logs (created_at desc);
create index if not exists idx_delivery_logs_status on public.notification_delivery_logs (status, channel);

-- ----------------------------------------------------------------------------
-- User Activity Log
-- ----------------------------------------------------------------------------
create table if not exists public.user_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  action text not null,
  entity_type text not null,
  entity_id text,
  description text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_user_activity_user_created on public.user_activity (user_id, created_at desc);
create index if not exists idx_user_activity_created on public.user_activity (created_at desc);

-- ----------------------------------------------------------------------------
-- Community Submissions (Moderated by Admins)
-- ----------------------------------------------------------------------------
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  category_id uuid references public.categories (id) on delete set null,
  title text not null,
  summary text not null,
  details text not null,
  external_url text,
  location text,
  status public.submission_status not null default 'pending',
  review_note text,
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_submissions_status on public.submissions (status, created_at desc);

drop trigger if exists trg_submissions_updated_at on public.submissions;
create trigger trg_submissions_updated_at
  before update on public.submissions
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Reports (Moderation & Issue Reporting)
-- ----------------------------------------------------------------------------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references auth.users (id) on delete set null,
  reporter_email text,
  target_type text not null check (target_type in ('announcement', 'directory_item', 'submission', 'user', 'platform_issue', 'other')),
  target_id text,
  reason text not null,
  details text not null,
  status public.report_status not null default 'open',
  resolution_note text,
  handled_by uuid references auth.users (id) on delete set null,
  handled_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_reports_status on public.reports (status, created_at desc);

drop trigger if exists trg_reports_updated_at on public.reports;
create trigger trg_reports_updated_at
  before update on public.reports
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Support Tickets & Feedback (Help Centre)
-- ----------------------------------------------------------------------------
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  name text not null,
  email text not null,
  type public.ticket_type not null default 'support',
  subject text not null,
  message text not null,
  status public.ticket_status not null default 'open',
  admin_response text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_support_tickets_updated_at on public.support_tickets;
create trigger trg_support_tickets_updated_at
  before update on public.support_tickets
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- FAQs (Help Centre)
-- ----------------------------------------------------------------------------
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  category text not null default 'General',
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_faqs_updated_at on public.faqs;
create trigger trg_faqs_updated_at
  before update on public.faqs
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Auto-provision profile + notification preferences on new auth.users signup
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    email,
    full_name,
    display_name,
    terms_accepted_at,
    privacy_accepted_at
  )
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, ''), '@', 1)),
    case when coalesce((new.raw_user_meta_data ->> 'terms_accepted')::boolean, false) then timezone('utc', now()) else null end,
    case when coalesce((new.raw_user_meta_data ->> 'terms_accepted')::boolean, false) then timezone('utc', now()) else null end
  )
  on conflict (id) do nothing;

  insert into public.notification_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.notifications (user_id, title, message, category, priority, action_url)
  values (
    new.id,
    'Welcome to MANAK INSPIRE',
    'Your account is ready. Configure your alert preferences in the Notification Centre and add your first reminder on the Dashboard.',
    'system',
    'normal',
    '/notifications'
  );

  insert into public.user_activity (user_id, action, entity_type, entity_id, description)
  values (
    new.id,
    'account.created',
    'profile',
    new.id::text,
    'Created MANAK INSPIRE account'
  );

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- Keep directory_items.save_count synchronized
-- ----------------------------------------------------------------------------
create or replace function public.sync_directory_save_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT' and new.item_type = 'directory_item') then
    update public.directory_items set save_count = save_count + 1 where id = new.item_id;
  elsif (tg_op = 'DELETE' and old.item_type = 'directory_item') then
    update public.directory_items set save_count = greatest(0, save_count - 1) where id = old.item_id;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_saved_items_count on public.saved_items;
create trigger trg_saved_items_count
  after insert or delete on public.saved_items
  for each row execute function public.sync_directory_save_count();
