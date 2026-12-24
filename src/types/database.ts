export type AdminRoleType = 'super_admin' | 'admin' | 'moderator';

export type NotificationChannel = 'in_app' | 'push' | 'email';

export type NotificationCategory =
  | 'system'
  | 'reminder'
  | 'announcement'
  | 'community'
  | 'security'
  | 'service';

export type NotificationPriority = 'low' | 'normal' | 'high' | 'urgent';

export type DeliveryStatus = 'pending' | 'queued' | 'delivered' | 'failed' | 'skipped';

export type ContentStatus = 'draft' | 'published' | 'archived';

export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export type ReportStatus = 'open' | 'reviewing' | 'resolved' | 'dismissed';

export type ReminderStatus = 'active' | 'completed' | 'snoozed' | 'cancelled';

export type TicketType = 'support' | 'issue' | 'feedback';

export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  display_name: string | null;
  phone: string | null;
  location: string | null;
  bio: string | null;
  avatar_url: string | null;
  timezone: string;
  theme_preference: ThemePreference;
  profile_visibility: 'private' | 'community';
  analytics_consent: boolean;
  marketing_consent: boolean;
  terms_accepted_at: string | null;
  privacy_accepted_at: string | null;
  is_suspended: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminRole {
  id: string;
  user_id: string;
  role: AdminRoleType;
  granted_by: string | null;
  notes: string | null;
  created_at: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DirectoryItem {
  id: string;
  category_id: string | null;
  title: string;
  slug: string;
  summary: string;
  content: string;
  provider_name: string;
  region: string;
  external_url: string | null;
  tags: string[];
  is_featured: boolean;
  save_count: number;
  status: ContentStatus;
  published_at: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  category?: Pick<Category, 'id' | 'slug' | 'name' | 'icon'> | null;
}

export interface Announcement {
  id: string;
  category_id: string | null;
  title: string;
  summary: string;
  body: string;
  severity: 'info' | 'advisory' | 'important' | 'maintenance';
  is_pinned: boolean;
  status: ContentStatus;
  action_label: string | null;
  action_url: string | null;
  published_at: string | null;
  expires_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  category?: Pick<Category, 'id' | 'slug' | 'name'> | null;
}

export interface Reminder {
  id: string;
  user_id: string;
  title: string;
  notes: string;
  due_at: string;
  repeat_rule: 'none' | 'daily' | 'weekly' | 'monthly';
  priority: NotificationPriority;
  status: ReminderStatus;
  notify_in_app: boolean;
  notify_push: boolean;
  notify_email: boolean;
  last_notified_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SavedItem {
  id: string;
  user_id: string;
  item_type: 'directory_item' | 'announcement' | 'submission';
  item_id: string;
  title: string;
  summary: string;
  url: string | null;
  category_name: string | null;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  action_url: string | null;
  metadata: Record<string, unknown>;
  is_read: boolean;
  read_at: string | null;
  scheduled_for: string | null;
  sent_at: string | null;
  created_by: string | null;
  created_at: string;
}

export interface NotificationPreferences {
  user_id: string;
  in_app_enabled: boolean;
  push_enabled: boolean;
  email_enabled: boolean;
  category_system: boolean;
  category_reminder: boolean;
  category_announcement: boolean;
  category_community: boolean;
  category_security: boolean;
  category_service: boolean;
  digest_frequency: 'instant' | 'daily' | 'weekly' | 'never';
  quiet_hours_enabled: boolean;
  quiet_hours_start: string;
  quiet_hours_end: string;
  push_permission_state: 'default' | 'granted' | 'denied';
  consent_updated_at: string;
  updated_at: string;
}

export interface PushSubscriptionRecord {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  user_agent: string | null;
  is_active: boolean;
  last_error: string | null;
  created_at: string;
  updated_at: string;
}

export interface ScheduledNotificationJob {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  action_url: string | null;
  channels: NotificationChannel[];
  audience_type: 'all_consented' | 'admins' | 'single_user';
  target_user_id: string | null;
  scheduled_for: string;
  status: 'scheduled' | 'processing' | 'completed' | 'failed' | 'cancelled';
  recipient_count: number;
  delivered_count: number;
  failed_count: number;
  error_summary: string | null;
  dispatched_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface NotificationDeliveryLog {
  id: string;
  notification_id: string | null;
  job_id: string | null;
  user_id: string | null;
  channel: NotificationChannel;
  status: DeliveryStatus;
  provider: string;
  recipient_ref: string | null;
  error_message: string | null;
  attempt_count: number;
  delivered_at: string | null;
  created_at: string;
}

export interface UserActivity {
  id: string;
  user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  description: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface Submission {
  id: string;
  user_id: string | null;
  category_id: string | null;
  title: string;
  summary: string;
  details: string;
  external_url: string | null;
  location: string | null;
  status: SubmissionStatus;
  review_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
  category?: Pick<Category, 'id' | 'slug' | 'name'> | null;
}

export interface Report {
  id: string;
  reporter_id: string | null;
  reporter_email: string | null;
  target_type: 'announcement' | 'directory_item' | 'submission' | 'user' | 'platform_issue' | 'other';
  target_id: string | null;
  reason: string;
  details: string;
  status: ReportStatus;
  resolution_note: string | null;
  handled_by: string | null;
  handled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SupportTicket {
  id: string;
  user_id: string | null;
  name: string;
  email: string;
  type: TicketType;
  subject: string;
  message: string;
  status: TicketStatus;
  admin_response: string | null;
  created_at: string;
  updated_at: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}
