-- ============================================================================
-- MANAK INSPIRE — 0003_seed_data.sql
-- Initial realistic seed data for categories, directory, announcements, FAQs
-- Idempotent (safe to re-run)
-- ============================================================================

insert into public.categories (slug, name, description, icon, sort_order) values
  ('everyday-essentials', 'Everyday Essentials', 'Practical guides for household schedules, utility management, and document renewals.', 'home', 1),
  ('civic-services', 'Civic Services', 'Public portals, local registrations, municipal updates, and official deadlines.', 'landmark', 2),
  ('health-wellbeing', 'Health & Wellbeing', 'Appointment planning, preventive checkups, pharmacy reminders, and wellness routines.', 'heart-pulse', 3),
  ('finance-deadlines', 'Finance & Deadlines', 'Tax windows, bill cycles, subscription audits, and banking safety alerts.', 'wallet', 4),
  ('digital-safety', 'Digital Safety', 'Privacy checklists, two-factor setup guides, and scam-prevention advisories.', 'shield-check', 5),
  ('learning-skills', 'Learning & Skills', 'Curated public courses, digital literacy primers, and productivity toolkits.', 'book-open', 6),
  ('mobility-transit', 'Mobility & Transit', 'Travel advisories, pass renewals, route planning, and commute notices.', 'route', 7),
  ('community-support', 'Community Support', 'Local helplines, volunteer initiatives, and neighborhood bulletin resources.', 'users', 8)
on conflict (slug) do nothing;

-- Directory Items
insert into public.directory_items (category_id, title, slug, summary, content, provider_name, region, external_url, tags, is_featured, status)
select c.id, v.title, v.slug, v.summary, v.content, v.provider_name, v.region, v.external_url, v.tags, v.is_featured, 'published'
from (values
  ('everyday-essentials', 'Annual Home Maintenance Checklist', 'annual-home-maintenance-checklist',
   'Seasonal inspection guide covering electrical safety, water filtration, HVAC servicing, and appliance warranties.',
   'Keep a calm yearly rhythm for home upkeep. Track filter swaps every 90 days, smoke-detector battery checks twice a year, and warranty expiry reminders before coverage ends.',
   'MANAK Editorial', 'Global', null, array['home', 'maintenance', 'checklist'], true),
  ('civic-services', 'Identity & Document Renewal Calendar', 'identity-document-renewal-calendar',
   'Never miss passport, driver license, or address-proof renewal windows with staged 90/30/7-day reminders.',
   'Set proactive reminders well ahead of government appointment backlogs. Gather proof of address, previous document copies, and fee receipts in a single checklist before submitting.',
   'Public Services Desk', 'India & Global', null, array['documents', 'renewals', 'civic'], true),
  ('digital-safety', 'Two-Factor Authentication Hardening Guide', 'two-factor-authentication-hardening',
   'Step-by-step instructions to secure email, banking, and cloud accounts with authenticator apps and backup codes.',
   'Move critical accounts away from SMS-only codes to TOTP authenticator apps or passkeys. Store printed recovery codes offline and audit connected third-party apps every quarter.',
   'Trust & Safety Team', 'Global', null, array['security', '2fa', 'privacy'], true),
  ('finance-deadlines', 'Quarterly Subscription & Bill Audit', 'quarterly-subscription-bill-audit',
   'Identify unused recurring charges, compare annual billing savings, and schedule utility due dates cleanly.',
   'Review bank and card statements once a quarter. Flag auto-renewals 14 days prior to billing date and move predictable bills onto calendar reminders to eliminate late fees.',
   'Personal Finance Desk', 'Global', null, array['bills', 'budget', 'subscriptions'], true),
  ('health-wellbeing', 'Preventive Health Checkup Planner', 'preventive-health-checkup-planner',
   'Organize annual blood panels, dental visits, vision exams, and vaccination schedules for yourself and family.',
   'Consistent preventive care reduces stress and last-minute emergencies. Log last visit dates, attach preparation reminders (such as fasting windows), and set gentle yearly alerts.',
   'Wellness Advisory', 'Global', null, array['health', 'checkups', 'family'], true),
  ('mobility-transit', 'Commute Pass & Vehicle Compliance Tracker', 'commute-pass-vehicle-compliance',
   'Track transit pass renewals, insurance expiry, emission checks, and scheduled servicing intervals.',
   'Combine transit renewals and vehicle compliance into one dependable schedule with lead-time reminders so commutes remain uninterrupted.',
   'Transit Desk', 'India & Global', null, array['commute', 'vehicle', 'insurance'], false),
  ('learning-skills', 'Digital Literacy Essentials for Everyday Tasks', 'digital-literacy-essentials',
   'Plain-language modules covering safe online payments, PDF forms, cloud backups, and accessibility settings.',
   'Designed for beginners and caregivers helping family members navigate everyday digital portals confidently and safely.',
   'MANAK Learning Lab', 'Global', null, array['literacy', 'guides', 'accessibility'], false),
  ('community-support', 'Verified Emergency Contacts & Helplines Template', 'verified-emergency-contacts-template',
   'Structure a printable and digital card for medical, civic, utility outage, and neighborhood support numbers.',
   'Store local ambulance, power/water outage, cyber-crime reporting, and trusted family contacts together so anyone in the household can reach help quickly.',
   'Community Care', 'India & Global', null, array['emergency', 'contacts', 'helpline'], true),
  ('civic-services', 'Local Utility Outage Preparation Guide', 'local-utility-outage-preparation',
   'Practical preparation steps for planned power, water, or broadband maintenance windows in your neighborhood.',
   'Keep power banks charged, store drinking water safely ahead of scheduled shutoffs, and enable civic advisory notifications so planned interruptions never catch you off guard.',
   'Public Services Desk', 'Global', null, array['utilities', 'preparedness', 'alerts'], false),
  ('digital-safety', 'Recognizing Phishing & Payment Impersonation', 'recognizing-phishing-impersonation',
   'Common warning signs in urgent SMS, email, and voice calls pretending to be banks, couriers, or agencies.',
   'Verify unexpected requests independently using official phone numbers or apps. Never share one-time passcodes, remote-access codes, or urgent wire details via incoming links.',
   'Trust & Safety Team', 'Global', null, array['phishing', 'scams', 'safety'], false)
) as v(cat_slug, title, slug, summary, content, provider_name, region, external_url, tags, is_featured)
join public.categories c on c.slug = v.cat_slug
on conflict (slug) do nothing;

-- Published Announcements
insert into public.announcements (category_id, title, summary, body, severity, is_pinned, status, action_label, action_url, published_at)
select c.id, v.title, v.summary, v.body, v.severity, v.is_pinned, 'published', v.action_label, v.action_url, timezone('utc', now()) - v.age_interval
from (values
  ('everyday-essentials', 'Welcome to the MANAK INSPIRE Public Release',
   'Your unified space for dependable reminders, discoverable guides, and permission-based alerts is now live.',
   'MANAK INSPIRE brings everyday planning into one calm, accessible workspace. Save services from the Discover directory, schedule personal reminders, and choose exactly which alert channels you want to hear from in the Notification Centre. Every notification respects your explicit preferences and quiet hours.',
   'important', true, 'Explore Discover', '/discover', interval '2 hours'),
  ('digital-safety', 'New Consent-First Notification Controls',
   'Manage in-app alerts, browser push subscriptions, email delivery, and quiet hours from one clear settings panel.',
   'We believe notifications should reduce noise, never create it. Visit the Notification Centre to enable or disable individual channels, pick which categories reach you, and verify delivery status logs at any time.',
   'info', false, 'Manage Preferences', '/notifications', interval '1 day'),
  ('community-support', 'Community Submissions Now Open for Local Resources',
   'Share verified neighborhood guides, public workshops, or helpful civic links for editorial review.',
   'Every community submission enters our moderation queue before appearing publicly so the directory remains trustworthy and free from spam. Submit a resource or flag outdated entries directly from the Community page.',
   'advisory', false, 'Visit Community', '/community', interval '3 days')
) as v(cat_slug, title, summary, body, severity, is_pinned, action_label, action_url, age_interval)
join public.categories c on c.slug = v.cat_slug
where not exists (select 1 from public.announcements a where a.title = v.title);

-- FAQs
insert into public.faqs (category, question, answer, sort_order, is_published)
select v.category, v.question, v.answer, v.sort_order, true
from (values
  ('Getting Started', 'What is MANAK INSPIRE?',
   'MANAK INSPIRE is an everyday digital platform designed to organize useful service information, personal reminders, community updates, and permission-based notifications in one accessible, reliable workspace.', 1),
  ('Getting Started', 'Do I need an account to browse Discover and Community updates?',
   'No. You can freely browse the Discover directory, published announcements, and Help Centre FAQs without signing in. Creating a free account unlocks personal reminders, saved bookmarks, real-time notifications, community submissions, and synced preferences.', 2),
  ('Notifications', 'How do browser push and email notifications work?',
   'You opt in separately for in-app, browser push, and email channels inside the Notification Centre. Browser push requires explicit browser permission and uses encrypted VAPID delivery through our service worker. Quiet hours prevent non-urgent alerts from disturbing you.', 3),
  ('Notifications', 'Why did I not receive a scheduled alert?',
   'Check your Notification Preferences to confirm the relevant channel and category are enabled, ensure browser push permission is granted (not blocked in browser settings), and inspect the Delivery Status panel for any provider error logs.', 4),
  ('Privacy & Security', 'How is my personal data protected?',
   'Every table uses PostgreSQL Row Level Security (RLS) inside Supabase so users can only read or update their own reminders, saved items, profile, and notifications. Secret API keys and service-role credentials are never exposed in frontend code.', 5),
  ('Privacy & Security', 'Can I export or control my account information?',
   'Yes. Open your Profile page to adjust visibility, update analytics and marketing consent, trigger a password reset email, or export your profile, reminders, and activity history as JSON at any time.', 6),
  ('Community', 'How are community submissions and reports reviewed?',
   'Submitted resources start in a Pending state and are reviewed by administrators before being published to the community. Any member can report inaccurate, outdated, or inappropriate content directly from the Community or Discover pages.', 7),
  ('Administration', 'How do administrators gain access to the Admin Dashboard?',
   'Admin privileges are strictly controlled in the admin_roles PostgreSQL table and enforced both in server routes and database RLS policies. Only users assigned moderator, admin, or super_admin roles can view or act inside /admin.', 8)
) as v(category, question, answer, sort_order)
where not exists (select 1 from public.faqs f where f.question = v.question);
