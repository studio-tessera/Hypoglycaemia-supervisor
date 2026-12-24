"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  BarChart3,
  Bell,
  CheckCircle2,
  Flag,
  FolderKanban,
  Megaphone,
  Play,
  ShieldAlert,
  Trash2,
  Users,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  Announcement,
  Category,
  NotificationCategory,
  NotificationChannel,
  NotificationDeliveryLog,
  NotificationPriority,
  Profile,
  Report,
  ScheduledNotificationJob,
  Submission,
  SupportTicket,
  UserActivity,
} from "@/types/database";
import { EmptyState, LoadingRows } from "@/components/EmptyState";
import { StatusBadge, severityVariant } from "@/components/StatusBadge";
import { formatDateTime, formatRelativeTime, slugify } from "@/lib/format";
import { announcementSchema, categorySchema } from "@/lib/validation";

type AdminTab =
  | "overview"
  | "users"
  | "announcements"
  | "notifications"
  | "categories"
  | "submissions"
  | "reports"
  | "activity";

interface AnalyticsData {
  totalUsers: number;
  activeReminders: number;
  publishedAnnouncements: number;
  pendingSubmissions: number;
  openReports: number;
  openTickets: number;
  activePushSubscriptions: number;
  totalNotifications: number;
  delivery: { delivered: number; failed: number; skipped: number };
}

export default function AdminDashboardPage() {
  const { user, adminRole, loading: authLoading, supabaseConfigured } = useAuth();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [jobs, setJobs] = useState<ScheduledNotificationJob[]>([]);
  const [deliveryLogs, setDeliveryLogs] = useState<NotificationDeliveryLog[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [activities, setActivities] = useState<UserActivity[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Announcement creation state
  const [annTitle, setAnnTitle] = useState("");
  const [annSummary, setAnnSummary] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annSeverity, setAnnSeverity] = useState<"info" | "advisory" | "important" | "maintenance">("info");
  const [annStatus, setAnnStatus] = useState<"draft" | "published">("published");
  const [annPinned, setAnnPinned] = useState(false);

  // Category creation state
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  // Notification scheduler state
  const [jobTitle, setJobTitle] = useState("");
  const [jobMsg, setJobMsg] = useState("");
  const [jobCat, setJobCat] = useState<NotificationCategory>("announcement");
  const [jobPriority, setJobPriority] = useState<NotificationPriority>("normal");
  const [jobAudience, setJobAudience] = useState<"all_consented" | "admins" | "single_user">("all_consented");
  const [jobTargetId, setJobTargetId] = useState("");
  const [jobChannels, setJobChannels] = useState<NotificationChannel[]>(["in_app"]);
  const [jobSchedule, setJobSchedule] = useState(() =>
    new Date(Date.now() + 3600 * 1000).toISOString().slice(0, 16)
  );
  const [dispatchNow, setDispatchNow] = useState(true);

  const loadAdminData = useCallback(async () => {
    if (!supabaseConfigured || !user || !adminRole) {
      setLoading(false);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setLoading(true);
    setError(null);

    const [
      analyticsRes,
      profRes,
      annRes,
      jobRes,
      logRes,
      catRes,
      subRes,
      repRes,
      tickRes,
      actRes,
    ] = await Promise.all([
      fetch("/api/admin/analytics").then((r) => (r.ok ? r.json() : null)).catch(() => null),
      supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(100),
      supabase.from("announcements").select("*").order("created_at", { ascending: false }).limit(50),
      supabase
        .from("scheduled_notification_jobs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(40),
      supabase
        .from("notification_delivery_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(60),
      supabase.from("categories").select("*").order("sort_order", { ascending: true }),
      supabase.from("submissions").select("*").order("created_at", { ascending: false }).limit(60),
      supabase.from("reports").select("*").order("created_at", { ascending: false }).limit(60),
      supabase.from("support_tickets").select("*").order("created_at", { ascending: false }).limit(60),
      supabase.from("user_activity").select("*").order("created_at", { ascending: false }).limit(60),
    ]);

    if (analyticsRes) setAnalytics(analyticsRes as AnalyticsData);
    setProfiles((profRes.data as Profile[]) || []);
    setAnnouncements((annRes.data as Announcement[]) || []);
    setJobs((jobRes.data as ScheduledNotificationJob[]) || []);
    setDeliveryLogs((logRes.data as NotificationDeliveryLog[]) || []);
    setCategories((catRes.data as Category[]) || []);
    setSubmissions((subRes.data as Submission[]) || []);
    setReports((repRes.data as Report[]) || []);
    setTickets((tickRes.data as SupportTicket[]) || []);
    setActivities((actRes.data as UserActivity[]) || []);
    setLoading(false);
  }, [supabaseConfigured, user, adminRole]);

  useEffect(() => {
    if (authLoading) return;
    let active = true;
    queueMicrotask(() => {
      if (active) void loadAdminData();
    });
    return () => {
      active = false;
    };
  }, [authLoading, loadAdminData]);

  function toggleChannel(channel: NotificationChannel) {
    setJobChannels((prev) =>
      prev.includes(channel) ? prev.filter((c) => c !== channel) : [...prev, channel]
    );
  }

  async function handleCreateAnnouncement(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    const parsed = announcementSchema.safeParse({
      title: annTitle,
      summary: annSummary,
      body: annBody,
      severity: annSeverity,
      is_pinned: annPinned,
      status: annStatus,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Check announcement fields.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;
    setBusy(true);

    const { error: insErr } = await supabase.from("announcements").insert({
      title: parsed.data.title,
      summary: parsed.data.summary,
      body: parsed.data.body,
      severity: parsed.data.severity,
      is_pinned: parsed.data.is_pinned,
      status: parsed.data.status,
      published_at: parsed.data.status === "published" ? new Date().toISOString() : null,
      created_by: user.id,
    });

    setBusy(false);
    if (insErr) {
      setError(insErr.message);
      return;
    }
    setAnnTitle("");
    setAnnSummary("");
    setAnnBody("");
    setAnnPinned(false);
    setFeedback("Announcement saved.");
    await loadAdminData();
  }

  async function handleDeleteAnnouncement(id: string) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error: delErr } = await supabase.from("announcements").delete().eq("id", id);
    if (delErr) setError(delErr.message);
    else await loadAdminData();
  }

  async function handleToggleAnnouncementPublish(item: Announcement) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const nextStatus = item.status === "published" ? "archived" : "published";
    const { error: updErr } = await supabase
      .from("announcements")
      .update({
        status: nextStatus,
        published_at: nextStatus === "published" ? new Date().toISOString() : item.published_at,
      })
      .eq("id", item.id);
    if (updErr) setError(updErr.message);
    else await loadAdminData();
  }

  async function handleScheduleNotification(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    setBusy(true);

    const res = await fetch("/api/admin/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: jobTitle,
        message: jobMsg,
        category: jobCat,
        priority: jobPriority,
        channels: jobChannels,
        audience_type: jobAudience,
        target_user_id: jobAudience === "single_user" ? jobTargetId : "",
        scheduled_for: new Date(jobSchedule).toISOString(),
        dispatch_now: dispatchNow,
      }),
    });

    const body = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(body.error || "Could not schedule notification.");
      return;
    }

    setJobTitle("");
    setJobMsg("");
    setFeedback(
      body.dispatchedImmediately
        ? "Notification job created and dispatched immediately."
        : "Notification job scheduled successfully."
    );
    await loadAdminData();
  }

  async function handleRunDispatchNow() {
    setBusy(true);
    setError(null);
    setFeedback(null);
    const res = await fetch("/api/notifications/dispatch", { method: "POST" });
    const body = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(body.error || "Dispatch run failed.");
      return;
    }
    setFeedback(
      `Queue processed: ${body.jobsProcessed ?? 0} job(s), ${body.remindersDispatched ?? 0} reminder(s).`
    );
    await loadAdminData();
  }

  async function handleCreateCategory(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    const parsed = categorySchema.safeParse({
      name: catName,
      slug: slugify(catName),
      description: catDesc,
      icon: "compass",
      sort_order: categories.length + 1,
      is_active: true,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Check category details.");
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error: insErr } = await supabase.from("categories").insert(parsed.data);
    if (insErr) {
      setError(insErr.message);
      return;
    }
    setCatName("");
    setCatDesc("");
    setFeedback("Category added.");
    await loadAdminData();
  }

  async function handleToggleCategory(cat: Category) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error: updErr } = await supabase
      .from("categories")
      .update({ is_active: !cat.is_active })
      .eq("id", cat.id);
    if (updErr) setError(updErr.message);
    else await loadAdminData();
  }

  async function handleModerateSubmission(id: string, status: "approved" | "rejected") {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;
    const note = status === "approved" ? "Approved by administrator." : "Did not meet publishing guidelines.";
    const { error: updErr } = await supabase
      .from("submissions")
      .update({
        status,
        review_note: note,
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id);
    if (updErr) setError(updErr.message);
    else {
      setFeedback(`Submission marked ${status}.`);
      await loadAdminData();
    }
  }

  async function handleUpdateReport(id: string, status: "reviewing" | "resolved" | "dismissed") {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;
    const { error: updErr } = await supabase
      .from("reports")
      .update({
        status,
        handled_by: user.id,
        handled_at: new Date().toISOString(),
      })
      .eq("id", id);
    if (updErr) setError(updErr.message);
    else await loadAdminData();
  }

  async function handleUpdateTicket(id: string, status: "in_progress" | "resolved" | "closed") {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error: updErr } = await supabase
      .from("support_tickets")
      .update({ status })
      .eq("id", id);
    if (updErr) setError(updErr.message);
    else await loadAdminData();
  }

  async function handleToggleSuspend(profile: Profile) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error: updErr } = await supabase
      .from("profiles")
      .update({ is_suspended: !profile.is_suspended })
      .eq("id", profile.id);
    if (updErr) setError(updErr.message);
    else await loadAdminData();
  }

  if (!supabaseConfigured) {
    return (
      <div className="section fade-in">
        <div className="container-narrow">
          <EmptyState
            icon={<AlertCircle size={22} />}
            title="Connect Supabase to access Admin Dashboard"
            description="Administration is strictly protected by Supabase Auth and PostgreSQL Row Level Security using the admin_roles table."
            action={
              <Link href="/help#setup" className="btn btn-primary">
                Setup instructions
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  if (authLoading || loading) {
    return (
      <div className="container section-tight">
        <LoadingRows count={4} />
      </div>
    );
  }

  if (!user || !adminRole) {
    return (
      <div className="section fade-in">
        <div className="container-narrow">
          <EmptyState
            icon={<ShieldAlert size={22} />}
            title="Administrator access required"
            description={
              user
                ? "Your account does not hold an administrator or moderator role in public.admin_roles."
                : "Sign in with an administrator account to access platform management tools."
            }
            action={
              <Link
                href={user ? "/dashboard" : "/auth/login?next=/admin"}
                className="btn btn-primary"
              >
                {user ? "Return to Dashboard" : "Sign in"}
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="container">
          <div className="page-header-row">
            <div>
              <span className="eyebrow">Administration · {adminRole}</span>
              <h1 className="page-title">MANAK INSPIRE Admin Console</h1>
              <p className="page-lead">
                Manage users, announcements, scheduled notifications, categories,
                community moderation, delivery logs, and system activity.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              onClick={() => void handleRunDispatchNow()}
            >
              <Play size={15} aria-hidden="true" />
              Run notification queue
            </button>
          </div>
        </div>
      </div>

      <section className="section-tight">
        <div className="container stack-md">
          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={17} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
          {feedback && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={17} aria-hidden="true" />
              <span>{feedback}</span>
            </div>
          )}

          <div className="tabs" role="tablist">
            {(
              [
                ["overview", "Analytics", BarChart3],
                ["users", `Users (${profiles.length})`, Users],
                ["announcements", `Announcements (${announcements.length})`, Megaphone],
                ["notifications", "Notifications & Delivery", Bell],
                ["categories", `Categories (${categories.length})`, FolderKanban],
                ["submissions", `Submissions (${submissions.filter((s) => s.status === "pending").length})`, CheckCircle2],
                ["reports", `Reports & Tickets (${reports.filter((r) => r.status === "open").length + tickets.filter((t) => t.status === "open").length})`, Flag],
                ["activity", "Activity", Activity],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                className={`tab-btn ${tab === key ? "active" : ""}`}
                onClick={() => setTab(key)}
              >
                <Icon size={15} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>

          {/* Overview / Analytics */}
          {tab === "overview" && (
            <div className="stack-lg">
              <div className="grid-4">
                <div className="stat-card">
                  <div className="stat-label">Registered users</div>
                  <div className="stat-value">{analytics?.totalUsers ?? profiles.length}</div>
                  <div className="stat-note">{analytics?.activePushSubscriptions ?? 0} push devices</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Notifications sent</div>
                  <div className="stat-value">{analytics?.totalNotifications ?? 0}</div>
                  <div className="stat-note">
                    {analytics?.delivery.delivered ?? 0} delivered · {analytics?.delivery.failed ?? 0} failed
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Pending reviews</div>
                  <div className="stat-value">{analytics?.pendingSubmissions ?? 0}</div>
                  <div className="stat-note">Community submissions</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Open reports &amp; tickets</div>
                  <div className="stat-value">
                    {(analytics?.openReports ?? 0) + (analytics?.openTickets ?? 0)}
                  </div>
                  <div className="stat-note">
                    {analytics?.openReports ?? 0} reports · {analytics?.openTickets ?? 0} support
                  </div>
                </div>
              </div>

              <div className="grid-2">
                <div className="card stack-sm">
                  <h2 className="card-title">Delivery health summary</h2>
                  <p className="secondary" style={{ fontSize: 14 }}>
                    Delivered: <strong>{analytics?.delivery.delivered ?? 0}</strong> &middot;{" "}
                    Skipped (consent/quiet hours/config):{" "}
                    <strong>{analytics?.delivery.skipped ?? 0}</strong> &middot;{" "}
                    Failed: <strong>{analytics?.delivery.failed ?? 0}</strong>
                  </p>
                </div>
                <div className="card stack-sm">
                  <h2 className="card-title">Content &amp; reminders</h2>
                  <p className="secondary" style={{ fontSize: 14 }}>
                    Published announcements:{" "}
                    <strong>{analytics?.publishedAnnouncements ?? 0}</strong> &middot;{" "}
                    Active reminders:{" "}
                    <strong>{analytics?.activeReminders ?? 0}</strong>
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Users */}
          {tab === "users" && (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Timezone</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {profiles.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.full_name || "—"}</strong></td>
                      <td className="mono">{p.email}</td>
                      <td className="mono">{p.timezone}</td>
                      <td>
                        <StatusBadge variant={p.is_suspended ? "danger" : "success"}>
                          {p.is_suspended ? "suspended" : "active"}
                        </StatusBadge>
                      </td>
                      <td className="mono muted">{formatRelativeTime(p.created_at)}</td>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-sm ${p.is_suspended ? "btn-secondary" : "btn-danger"}`}
                          onClick={() => void handleToggleSuspend(p)}
                        >
                          {p.is_suspended ? "Restore" : "Suspend"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Announcements */}
          {tab === "announcements" && (
            <div className="stack-lg">
              <form className="card form-stack" onSubmit={handleCreateAnnouncement}>
                <h2 className="card-title">Publish new announcement</h2>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="admin-ann-title">Title</label>
                    <input
                      id="admin-ann-title"
                      className="input"
                      value={annTitle}
                      onChange={(e) => setAnnTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="admin-ann-sev">Severity</label>
                    <select
                      id="admin-ann-sev"
                      className="select"
                      value={annSeverity}
                      onChange={(e) =>
                        setAnnSeverity(e.target.value as "info" | "advisory" | "important" | "maintenance")
                      }
                    >
                      <option value="info">Info</option>
                      <option value="advisory">Advisory</option>
                      <option value="important">Important</option>
                      <option value="maintenance">Maintenance</option>
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="admin-ann-summary">Summary</label>
                  <input
                    id="admin-ann-summary"
                    className="input"
                    value={annSummary}
                    onChange={(e) => setAnnSummary(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="admin-ann-body">Body</label>
                  <textarea
                    id="admin-ann-body"
                    className="textarea"
                    value={annBody}
                    onChange={(e) => setAnnBody(e.target.value)}
                    required
                  />
                </div>
                <div className="row-between">
                  <div className="row-gap">
                    <select
                      className="select"
                      style={{ width: 140 }}
                      value={annStatus}
                      onChange={(e) => setAnnStatus(e.target.value as "draft" | "published")}
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={annPinned}
                        onChange={(e) => setAnnPinned(e.target.checked)}
                      />
                      <span>Pin to top</span>
                    </label>
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={busy}>
                    Save announcement
                  </button>
                </div>
              </form>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Severity</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {announcements.map((a) => (
                      <tr key={a.id}>
                        <td><strong>{a.title}</strong></td>
                        <td><StatusBadge variant={severityVariant(a.severity)}>{a.severity}</StatusBadge></td>
                        <td><StatusBadge variant={severityVariant(a.status)}>{a.status}</StatusBadge></td>
                        <td className="mono muted">{formatDateTime(a.created_at)}</td>
                        <td className="row-gap">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => void handleToggleAnnouncementPublish(a)}
                          >
                            {a.status === "published" ? "Archive" : "Publish"}
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => void handleDeleteAnnouncement(a.id)}
                          >
                            <Trash2 size={13} aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Notifications & Delivery */}
          {tab === "notifications" && (
            <div className="stack-lg">
              <form className="card form-stack" onSubmit={handleScheduleNotification}>
                <h2 className="card-title">Create or schedule notification</h2>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="job-title">Title</label>
                    <input
                      id="job-title"
                      className="input"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="job-cat">Category</label>
                    <select
                      id="job-cat"
                      className="select"
                      value={jobCat}
                      onChange={(e) => setJobCat(e.target.value as NotificationCategory)}
                    >
                      <option value="announcement">Announcement</option>
                      <option value="service">Service</option>
                      <option value="system">System</option>
                      <option value="security">Security</option>
                      <option value="community">Community</option>
                      <option value="reminder">Reminder</option>
                    </select>
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="job-msg">Message</label>
                  <textarea
                    id="job-msg"
                    className="textarea"
                    style={{ minHeight: 82 }}
                    value={jobMsg}
                    onChange={(e) => setJobMsg(e.target.value)}
                    required
                  />
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="job-aud">Audience</label>
                    <select
                      id="job-aud"
                      className="select"
                      value={jobAudience}
                      onChange={(e) =>
                        setJobAudience(e.target.value as "all_consented" | "admins" | "single_user")
                      }
                    >
                      <option value="all_consented">All active consented users</option>
                      <option value="admins">Administrators only</option>
                      <option value="single_user">Single user (by UUID)</option>
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="job-prio">Priority</label>
                    <select
                      id="job-prio"
                      className="select"
                      value={jobPriority}
                      onChange={(e) => setJobPriority(e.target.value as NotificationPriority)}
                    >
                      <option value="normal">Normal</option>
                      <option value="low">Low</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent (bypasses quiet hours)</option>
                    </select>
                  </div>
                </div>

                {jobAudience === "single_user" && (
                  <div className="field">
                    <label htmlFor="job-target">Target User UUID</label>
                    <input
                      id="job-target"
                      className="input mono"
                      placeholder="00000000-0000-0000-0000-000000000000"
                      value={jobTargetId}
                      onChange={(e) => setJobTargetId(e.target.value)}
                      required
                    />
                  </div>
                )}

                <div className="row-between">
                  <div className="row-gap">
                    {(["in_app", "push", "email"] as const).map((ch) => (
                      <label key={ch} className="checkbox-row">
                        <input
                          type="checkbox"
                          checked={jobChannels.includes(ch)}
                          onChange={() => toggleChannel(ch)}
                        />
                        <span className="mono">{ch}</span>
                      </label>
                    ))}
                  </div>
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={dispatchNow}
                      onChange={(e) => setDispatchNow(e.target.checked)}
                    />
                    <span>Dispatch immediately</span>
                  </label>
                </div>

                {!dispatchNow && (
                  <div className="field" style={{ maxWidth: 280 }}>
                    <label htmlFor="job-sched">Scheduled for</label>
                    <input
                      id="job-sched"
                      type="datetime-local"
                      className="input"
                      value={jobSchedule}
                      onChange={(e) => setJobSchedule(e.target.value)}
                      required
                    />
                  </div>
                )}

                <div>
                  <button type="submit" className="btn btn-primary" disabled={busy}>
                    {dispatchNow ? "Send notification job" : "Schedule job"}
                  </button>
                </div>
              </form>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Job</th>
                      <th>Channels</th>
                      <th>Status</th>
                      <th>Stats</th>
                      <th>Scheduled</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.map((j) => (
                      <tr key={j.id}>
                        <td><strong>{j.title}</strong><div className="muted" style={{ fontSize: 12 }}>{j.audience_type}</div></td>
                        <td className="mono">{(j.channels || []).join(", ")}</td>
                        <td><StatusBadge variant={severityVariant(j.status)}>{j.status}</StatusBadge></td>
                        <td className="mono">{j.delivered_count}/{j.recipient_count} ok · {j.failed_count} fail</td>
                        <td className="mono muted">{formatDateTime(j.scheduled_for)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Channel</th>
                      <th>Status</th>
                      <th>Provider</th>
                      <th>Error / Detail</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deliveryLogs.map((l) => (
                      <tr key={l.id}>
                        <td className="mono">{l.channel}</td>
                        <td><StatusBadge variant={severityVariant(l.status)}>{l.status}</StatusBadge></td>
                        <td>{l.provider}</td>
                        <td className="secondary">{l.error_message || "OK"}</td>
                        <td className="mono muted">{formatDateTime(l.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Categories */}
          {tab === "categories" && (
            <div className="stack-lg">
              <form className="card form-stack" onSubmit={handleCreateCategory}>
                <h2 className="card-title">Add category</h2>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="cat-name">Category name</label>
                    <input
                      id="cat-name"
                      className="input"
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="cat-desc">Description</label>
                    <input
                      id="cat-desc"
                      className="input"
                      value={catDesc}
                      onChange={(e) => setCatDesc(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <button type="submit" className="btn btn-primary">Add category</button>
                </div>
              </form>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Slug</th>
                      <th>Status</th>
                      <th>Toggle</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((c) => (
                      <tr key={c.id}>
                        <td><strong>{c.name}</strong></td>
                        <td className="mono">{c.slug}</td>
                        <td>
                          <StatusBadge variant={c.is_active ? "success" : "neutral"}>
                            {c.is_active ? "active" : "hidden"}
                          </StatusBadge>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => void handleToggleCategory(c)}
                          >
                            {c.is_active ? "Disable" : "Enable"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Submissions */}
          {tab === "submissions" && (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Summary</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th>Review</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((s) => (
                    <tr key={s.id}>
                      <td><strong>{s.title}</strong></td>
                      <td className="secondary">{s.summary}</td>
                      <td><StatusBadge variant={severityVariant(s.status)}>{s.status}</StatusBadge></td>
                      <td className="mono muted">{formatDateTime(s.created_at)}</td>
                      <td className="row-gap">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => void handleModerateSubmission(s.id, "approved")}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => void handleModerateSubmission(s.id, "rejected")}
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Reports & Support Tickets */}
          {tab === "reports" && (
            <div className="stack-lg">
              <div>
                <h2 className="card-title mb-md">Moderation reports</h2>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Target</th>
                        <th>Reason</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reports.map((r) => (
                        <tr key={r.id}>
                          <td className="mono">{r.target_type}</td>
                          <td><strong>{r.reason}</strong><div className="secondary" style={{ fontSize: 12.5 }}>{r.details}</div></td>
                          <td><StatusBadge variant={severityVariant(r.status)}>{r.status}</StatusBadge></td>
                          <td className="row-gap">
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => void handleUpdateReport(r.id, "reviewing")}>Review</button>
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => void handleUpdateReport(r.id, "resolved")}>Resolve</button>
                            <button type="button" className="btn btn-ghost btn-sm" onClick={() => void handleUpdateReport(r.id, "dismissed")}>Dismiss</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h2 className="card-title mb-md">Help Centre tickets &amp; feedback</h2>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Sender</th>
                        <th>Type</th>
                        <th>Subject</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tickets.map((t) => (
                        <tr key={t.id}>
                          <td><strong>{t.name}</strong><div className="muted mono" style={{ fontSize: 11.5 }}>{t.email}</div></td>
                          <td className="mono">{t.type}</td>
                          <td><strong>{t.subject}</strong><div className="secondary" style={{ fontSize: 12.5 }}>{t.message}</div></td>
                          <td><StatusBadge variant={severityVariant(t.status)}>{t.status}</StatusBadge></td>
                          <td className="row-gap">
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => void handleUpdateTicket(t.id, "in_progress")}>Start</button>
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => void handleUpdateTicket(t.id, "resolved")}>Resolve</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* System Activity */}
          {tab === "activity" && (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Action</th>
                    <th>Description</th>
                    <th>Entity</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {activities.map((act) => (
                    <tr key={act.id}>
                      <td className="mono">{act.action}</td>
                      <td>{act.description}</td>
                      <td className="mono muted">{act.entity_type}</td>
                      <td className="mono muted">{formatDateTime(act.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
