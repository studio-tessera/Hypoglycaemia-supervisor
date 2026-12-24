-- ============================================================================
-- MANAK INSPIRE — 0002_rls_policies.sql
-- Strict Row Level Security (RLS) & Role-Based Access Control (RBAC)
-- ============================================================================

-- Helper functions (SECURITY DEFINER prevents recursive RLS lookups)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_roles
    where user_id = auth.uid()
      and role in ('super_admin', 'admin', 'moderator')
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_roles
    where user_id = auth.uid()
      and role = 'super_admin'
  );
$$;

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.admin_roles enable row level security;
alter table public.categories enable row level security;
alter table public.directory_items enable row level security;
alter table public.announcements enable row level security;
alter table public.reminders enable row level security;
alter table public.saved_items enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.scheduled_notification_jobs enable row level security;
alter table public.notification_delivery_logs enable row level security;
alter table public.user_activity enable row level security;
alter table public.submissions enable row level security;
alter table public.reports enable row level security;
alter table public.support_tickets enable row level security;
alter table public.faqs enable row level security;

-- ----------------------------------------------------------------------------
-- profiles
-- ----------------------------------------------------------------------------
drop policy if exists "Users read own profile or admins read all" on public.profiles;
create policy "Users read own profile or admins read all"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Admins manage profiles" on public.profiles;
create policy "Admins manage profiles"
  on public.profiles for update
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- admin_roles
-- ----------------------------------------------------------------------------
drop policy if exists "Users see own role or admins see all" on public.admin_roles;
create policy "Users see own role or admins see all"
  on public.admin_roles for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Only super admins modify admin roles" on public.admin_roles;
create policy "Only super admins modify admin roles"
  on public.admin_roles for all
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- categories (public read, admin write)
-- ----------------------------------------------------------------------------
drop policy if exists "Anyone can view active categories" on public.categories;
create policy "Anyone can view active categories"
  on public.categories for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- directory_items (public read published, admin write)
-- ----------------------------------------------------------------------------
drop policy if exists "Anyone can view published directory items" on public.directory_items;
create policy "Anyone can view published directory items"
  on public.directory_items for select
  using (status = 'published' or public.is_admin());

drop policy if exists "Admins manage directory items" on public.directory_items;
create policy "Admins manage directory items"
  on public.directory_items for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- announcements (public read published, admin write)
-- ----------------------------------------------------------------------------
drop policy if exists "Anyone can view published announcements" on public.announcements;
create policy "Anyone can view published announcements"
  on public.announcements for select
  using (status = 'published' or public.is_admin());

drop policy if exists "Admins manage announcements" on public.announcements;
create policy "Admins manage announcements"
  on public.announcements for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- reminders (owner-scoped CRUD)
-- ----------------------------------------------------------------------------
drop policy if exists "Users manage own reminders" on public.reminders;
create policy "Users manage own reminders"
  on public.reminders for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- saved_items (owner-scoped CRUD)
-- ----------------------------------------------------------------------------
drop policy if exists "Users manage own saved items" on public.saved_items;
create policy "Users manage own saved items"
  on public.saved_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- notifications (owner read/update/delete; admins can insert/read)
-- ----------------------------------------------------------------------------
drop policy if exists "Users read own notifications" on public.notifications;
create policy "Users read own notifications"
  on public.notifications for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users update own notifications" on public.notifications;
create policy "Users update own notifications"
  on public.notifications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own notifications" on public.notifications;
create policy "Users delete own notifications"
  on public.notifications for delete
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Admins insert notifications" on public.notifications;
create policy "Admins insert notifications"
  on public.notifications for insert
  with check (public.is_admin() or auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- notification_preferences (owner-scoped)
-- ----------------------------------------------------------------------------
drop policy if exists "Users manage own notification preferences" on public.notification_preferences;
create policy "Users manage own notification preferences"
  on public.notification_preferences for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- push_subscriptions (owner-scoped)
-- ----------------------------------------------------------------------------
drop policy if exists "Users manage own push subscriptions" on public.push_subscriptions;
create policy "Users manage own push subscriptions"
  on public.push_subscriptions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Admins view push subscription counts" on public.push_subscriptions;
create policy "Admins view push subscription counts"
  on public.push_subscriptions for select
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- scheduled_notification_jobs (admin-only)
-- ----------------------------------------------------------------------------
drop policy if exists "Admins manage scheduled notification jobs" on public.scheduled_notification_jobs;
create policy "Admins manage scheduled notification jobs"
  on public.scheduled_notification_jobs for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- notification_delivery_logs (user sees own, admin sees all)
-- ----------------------------------------------------------------------------
drop policy if exists "Users view own delivery logs or admins view all" on public.notification_delivery_logs;
create policy "Users view own delivery logs or admins view all"
  on public.notification_delivery_logs for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Admins insert delivery logs" on public.notification_delivery_logs;
create policy "Admins insert delivery logs"
  on public.notification_delivery_logs for insert
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- user_activity (user reads/inserts own, admin reads all)
-- ----------------------------------------------------------------------------
drop policy if exists "Users read own activity or admins read all" on public.user_activity;
create policy "Users read own activity or admins read all"
  on public.user_activity for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users log own activity" on public.user_activity;
create policy "Users log own activity"
  on public.user_activity for insert
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- submissions (public read approved, owner read/insert own, admin moderate)
-- ----------------------------------------------------------------------------
drop policy if exists "Read approved submissions or own or admin" on public.submissions;
create policy "Read approved submissions or own or admin"
  on public.submissions for select
  using (status = 'approved' or auth.uid() = user_id or public.is_admin());

drop policy if exists "Authenticated users create submissions" on public.submissions;
create policy "Authenticated users create submissions"
  on public.submissions for insert
  with check (auth.uid() = user_id and status = 'pending');

drop policy if exists "Admins moderate submissions" on public.submissions;
create policy "Admins moderate submissions"
  on public.submissions for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins or owners delete pending submissions" on public.submissions;
create policy "Admins or owners delete pending submissions"
  on public.submissions for delete
  using (public.is_admin() or (auth.uid() = user_id and status = 'pending'));

-- ----------------------------------------------------------------------------
-- reports (anyone authenticated can submit; reporter or admin can read)
-- ----------------------------------------------------------------------------
drop policy if exists "Reporters view own reports or admins view all" on public.reports;
create policy "Reporters view own reports or admins view all"
  on public.reports for select
  using (auth.uid() = reporter_id or public.is_admin());

drop policy if exists "Users submit reports" on public.reports;
create policy "Users submit reports"
  on public.reports for insert
  with check (reporter_id is null or auth.uid() = reporter_id);

drop policy if exists "Admins handle reports" on public.reports;
create policy "Admins handle reports"
  on public.reports for update
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- support_tickets (anyone can insert; owner or admin reads; admin updates)
-- ----------------------------------------------------------------------------
drop policy if exists "Users view own tickets or admins view all" on public.support_tickets;
create policy "Users view own tickets or admins view all"
  on public.support_tickets for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Anyone can create support ticket" on public.support_tickets;
create policy "Anyone can create support ticket"
  on public.support_tickets for insert
  with check (user_id is null or auth.uid() = user_id);

drop policy if exists "Admins update support tickets" on public.support_tickets;
create policy "Admins update support tickets"
  on public.support_tickets for update
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- faqs (public read published, admin write)
-- ----------------------------------------------------------------------------
drop policy if exists "Anyone reads published FAQs" on public.faqs;
create policy "Anyone reads published FAQs"
  on public.faqs for select
  using (is_published = true or public.is_admin());

drop policy if exists "Admins manage FAQs" on public.faqs;
create policy "Admins manage FAQs"
  on public.faqs for all
  using (public.is_admin())
  with check (public.is_admin());
