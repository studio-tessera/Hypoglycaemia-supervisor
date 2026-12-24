# MANAK INSPIRE

A modern, responsive, accessible digital platform designed to simplify everyday activities with curated information, intelligent permission-based alerts, personal reminders, community updates, and secure administration.

Built with **Next.js (App Router)**, **TypeScript**, **Vanilla CSS** (light & dark themes), and **Supabase (PostgreSQL + Auth + Realtime + RLS)**.

---

## Key Features

### Public & Core Pages
- **Homepage (`/`)**: Platform overview, featured everyday services, live published announcements, quick access, how it works, benefits, community showcase, and support CTA.
- **Discover (`/discover`)**: Searchable service & guide directory with category filters, sorting (featured, most saved, newest, alphabetical), persistent bookmarking (`saved_items`), and content reporting.
- **Community (`/community`)**: Official announcements, moderator-approved community resources, validated submission form (`submissions` starting as `pending`), and reporting workflow.
- **Help Centre (`/help`)**: Searchable FAQs (`faqs`), contact support / issue reporting / feedback form (`support_tickets`), platform issue reporting modal (`reports`), and setup reference.
- **Privacy & Terms (`/privacy`, `/terms`)**: Clear consent-first data policy and usage terms.

### Authenticated User Experience
- **Authentication (`/auth/*`)**: Real Supabase Auth registration (with explicit Terms/Privacy consent), login, forgot-password email recovery, password reset, and PKCE callback route.
- **User Dashboard (`/dashboard`)**: Personalised greeting, active KPI cards, reminders CRUD (create, complete/reopen, delete, repeat rules, priority, per-reminder channels), recent notifications, saved items, activity feed, and quick actions.
- **Notification Centre (`/notifications`)**: Supabase Realtime live inbox, read/unread & category filters, notification history, mark read / mark all read / delete, per-channel and per-category preferences, quiet hours with timezone support, real browser Web Push opt-in/out (`public/sw.js` + VAPID), test alert trigger, and delivery status/error logs.
- **User Profile (`/profile`)**: Personal info management, timezone & theme preference sync, privacy/consent toggles, password reset trigger, and one-click JSON data export.

### Administration Console
- **Admin Dashboard (`/admin`)**: Strictly guarded by `public.admin_roles` (server-side checks + PostgreSQL RLS). Includes platform analytics, user management (suspend/restore), announcement publishing, notification job creation & scheduling, delivery log monitoring, category management, community submission approval/rejection, report & ticket moderation, and system activity logs.

---

## Architecture

```
src/
  app/                     # Next.js App Router pages & API route handlers
    api/
      health/              # Live config & DB connectivity check
      push/                # Web Push subscribe / unsubscribe endpoints
      notifications/       # Send-test & cron/admin dispatch processor
      admin/               # Admin analytics & notification scheduling APIs
  components/              # ThemeProvider, AuthProvider, Header, Footer, ReportModal, UI primitives
  lib/
    supabase/              # Browser, SSR server, service-role admin, and middleware clients
    notifications/         # Server multi-channel dispatcher (in-app, VAPID push, Resend email)
    validation.ts          # Zod schemas shared across forms and API endpoints
    format.ts              # Dates, relative time, initials, safe URL checks, quiet hours
  types/database.ts        # Full TypeScript definitions matching PostgreSQL schema
supabase/
  migrations/
    0001_initial_schema.sql  # Tables, enums, triggers, FTS vector, Realtime publication
    0002_rls_policies.sql    # Row Level Security & SECURITY DEFINER RBAC helpers
    0003_seed_data.sql       # Idempotent seed data (categories, directory, announcements, FAQs)
public/sw.js               # Real Web Push service worker
tests/core.test.ts         # Node test runner suite for validation & utilities
```

---

## Local Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Create & migrate Supabase PostgreSQL
Create a project at [supabase.com](https://supabase.com), open the **SQL Editor**, and run these migration files in order:
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_rls_policies.sql`
3. `supabase/migrations/0003_seed_data.sql`

*(Alternatively, run `supabase db push` if using the Supabase CLI.)*

### 3. Configure environment variables
Copy `.env.example` to `.env.local` and fill in your credentials:
```bash
cp .env.example .env.local
```

Required for core auth & persistence:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` *(server-only — never expose publicly)*

Optional for live Browser Push & Email delivery:
- Generate VAPID keys: `npx web-push generate-vapid-keys`
  - `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`
- Resend API key for email delivery:
  - `RESEND_API_KEY`, `EMAIL_FROM`
- Cron protection secret for scheduled dispatch:
  - `NOTIFICATION_DISPATCH_SECRET`

### 4. Grant your first administrator account
After signing up in the app, run in Supabase SQL Editor:
```sql
insert into public.admin_roles (user_id, role, notes)
select id, 'super_admin', 'Initial platform owner'
from auth.users
where email = 'your-email@example.com';
```

### 5. Run the development server
```bash
npm run dev
```

Verify configuration status at `http://localhost:3000/api/health`.

---

## Testing & Verification

```bash
npm run typecheck   # TypeScript strict check
npm run lint        # ESLint
npm test            # Unit tests (validation, quiet hours, safe URLs)
npm run build       # Production Next.js build
```

---

## Deployment

Deploy seamlessly to Vercel or any Node.js host:
1. Add all environment variables from `.env.example` to your host's project settings.
2. Add your production URL + `/auth/callback` to Supabase **Authentication → URL Configuration → Redirect URLs**.
3. Configure a scheduled cron request (e.g. every 5–15 minutes) to:
   ```http
   POST https://your-domain.com/api/notifications/dispatch
   Authorization: Bearer <NOTIFICATION_DISPATCH_SECRET>
   ```
   This dispatches due scheduled notification jobs and due personal reminders across in-app, browser push, and email channels while strictly honoring user consent and quiet hours.

---

## Security Notes
- Every database table enables Row Level Security (RLS).
- Admin routes verify `public.admin_roles` both at the API layer and in PostgreSQL RLS policies.
- `SUPABASE_SERVICE_ROLE_KEY`, `VAPID_PRIVATE_KEY`, `RESEND_API_KEY`, and `NOTIFICATION_DISPATCH_SECRET` are strictly server-only.
- External links are validated with `isSafeHttpUrl` to block `javascript:` and unsafe schemes.
- Security response headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) are enabled in `next.config.ts`.
