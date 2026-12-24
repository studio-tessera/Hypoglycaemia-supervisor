"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Bell,
  Bookmark,
  CalendarPlus,
  Check,
  CheckCircle2,
  Compass,
  Plus,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  NotificationItem,
  Reminder,
  SavedItem,
  UserActivity,
} from "@/types/database";
import { EmptyState, LoadingRows } from "@/components/EmptyState";
import { StatusBadge, severityVariant } from "@/components/StatusBadge";
import { formatDateTime, formatRelativeTime } from "@/lib/format";
import { reminderSchema } from "@/lib/validation";

export default function DashboardPage() {
  const { user, profile, unreadCount, loading: authLoading, supabaseConfigured } =
    useAuth();

  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [recentNotifications, setRecentNotifications] = useState<NotificationItem[]>([]);
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [activity, setActivity] = useState<UserActivity[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // New reminder form
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dueAt, setDueAt] = useState(() => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 16);
  });
  const [repeatRule, setRepeatRule] = useState<"none" | "daily" | "weekly" | "monthly">("none");
  const [priority, setPriority] = useState<"low" | "normal" | "high" | "urgent">("normal");
  const [notifyInApp, setNotifyInApp] = useState(true);
  const [notifyPush, setNotifyPush] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState(false);
  const [savingReminder, setSavingReminder] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!supabaseConfigured || !user) {
      setLoadingData(false);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setLoadingData(true);
    setError(null);

    const [remRes, notifRes, savedRes, actRes] = await Promise.all([
      supabase
        .from("reminders")
        .select("*")
        .eq("user_id", user.id)
        .order("status", { ascending: true })
        .order("due_at", { ascending: true })
        .limit(12),
      supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("saved_items")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(6),
      supabase
        .from("user_activity")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(6),
    ]);

    if (remRes.error || notifRes.error || savedRes.error || actRes.error) {
      setError(
        remRes.error?.message ||
          notifRes.error?.message ||
          savedRes.error?.message ||
          actRes.error?.message ||
          "Could not load dashboard data."
      );
    }

    setReminders((remRes.data as Reminder[]) || []);
    setRecentNotifications((notifRes.data as NotificationItem[]) || []);
    setSavedItems((savedRes.data as SavedItem[]) || []);
    setActivity((actRes.data as UserActivity[]) || []);
    setLoadingData(false);
  }, [supabaseConfigured, user]);

  useEffect(() => {
    if (authLoading) return;
    let active = true;
    queueMicrotask(() => {
      if (active) void loadDashboard();
    });
    return () => {
      active = false;
    };
  }, [authLoading, loadDashboard]);

  async function handleCreateReminder(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    const parsed = reminderSchema.safeParse({
      title,
      notes,
      due_at: dueAt,
      repeat_rule: repeatRule,
      priority,
      notify_in_app: notifyInApp,
      notify_push: notifyPush,
      notify_email: notifyEmail,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Check reminder details.");
      return;
    }

    if (!user) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setSavingReminder(true);
    const isoDue = new Date(parsed.data.due_at).toISOString();
    const { data: created, error: insertError } = await supabase
      .from("reminders")
      .insert({
        user_id: user.id,
        title: parsed.data.title,
        notes: parsed.data.notes || "",
        due_at: isoDue,
        repeat_rule: parsed.data.repeat_rule,
        priority: parsed.data.priority,
        notify_in_app: parsed.data.notify_in_app,
        notify_push: parsed.data.notify_push,
        notify_email: parsed.data.notify_email,
      })
      .select("*")
      .single();

    if (insertError) {
      setSavingReminder(false);
      setError(insertError.message);
      return;
    }

    await supabase.from("user_activity").insert({
      user_id: user.id,
      action: "reminder.created",
      entity_type: "reminder",
      entity_id: created.id,
      description: `Added reminder "${parsed.data.title}"`,
    });

    setSavingReminder(false);
    setTitle("");
    setNotes("");
    setShowForm(false);
    setFeedback("Reminder saved.");
    await loadDashboard();
  }

  async function toggleReminderComplete(reminder: Reminder) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;

    const nextStatus = reminder.status === "completed" ? "active" : "completed";
    const { error: updateError } = await supabase
      .from("reminders")
      .update({
        status: nextStatus,
        completed_at: nextStatus === "completed" ? new Date().toISOString() : null,
      })
      .eq("id", reminder.id)
      .eq("user_id", user.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    await supabase.from("user_activity").insert({
      user_id: user.id,
      action: nextStatus === "completed" ? "reminder.completed" : "reminder.reopened",
      entity_type: "reminder",
      entity_id: reminder.id,
      description:
        nextStatus === "completed"
          ? `Completed "${reminder.title}"`
          : `Reopened "${reminder.title}"`,
    });

    await loadDashboard();
  }

  async function deleteReminder(reminder: Reminder) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;

    const { error: delError } = await supabase
      .from("reminders")
      .delete()
      .eq("id", reminder.id)
      .eq("user_id", user.id);

    if (delError) {
      setError(delError.message);
      return;
    }
    await loadDashboard();
  }

  if (!supabaseConfigured) {
    return (
      <div className="section fade-in">
        <div className="container-narrow">
          <EmptyState
            icon={<AlertCircle size={22} />}
            title="Connect Supabase to activate your Dashboard"
            description="Personal reminders, saved items, real-time notifications, and activity logs persist inside Supabase PostgreSQL. Add your environment variables in .env.local and apply the SQL migrations to get started."
            action={
              <Link href="/help#setup" className="btn btn-primary">
                View setup instructions
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  if (authLoading || loadingData) {
    return (
      <div className="container section-tight">
        <LoadingRows count={4} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="section fade-in">
        <div className="container-narrow">
          <EmptyState
            icon={<UserCheck size={22} />}
            title="Sign in to view your personal Dashboard"
            description="Track upcoming reminders, review saved services, and manage your recent notifications securely."
            action={
              <Link href="/auth/login?next=/dashboard" className="btn btn-primary">
                Sign in
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const activeReminders = reminders.filter((r) => r.status === "active");
  const completedCount = reminders.filter((r) => r.status === "completed").length;
  const greetingName = profile?.display_name || profile?.full_name || "there";

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="container">
          <div className="page-header-row">
            <div>
              <span className="eyebrow">User Dashboard</span>
              <h1 className="page-title">Welcome back, {greetingName}</h1>
              <p className="page-lead">
                Here is a calm summary of your upcoming reminders, alerts, saved
                guides, and recent account activity.
              </p>
            </div>
            <div className="row-gap">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowForm((v) => !v)}
              >
                <Plus size={16} aria-hidden="true" />
                {showForm ? "Close form" : "New reminder"}
              </button>
              <Link href="/discover" className="btn btn-secondary">
                <Compass size={16} aria-hidden="true" />
                Discover
              </Link>
            </div>
          </div>
        </div>
      </div>

      <section className="section-tight">
        <div className="container stack-lg">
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

          {/* Summary KPI Row */}
          <div className="grid-4">
            <div className="stat-card">
              <div className="stat-label">
                <span>Active reminders</span>
                <CalendarPlus size={15} aria-hidden="true" />
              </div>
              <div className="stat-value">{activeReminders.length}</div>
              <div className="stat-note">{completedCount} completed</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">
                <span>Unread alerts</span>
                <Bell size={15} aria-hidden="true" />
              </div>
              <div className="stat-value">{unreadCount}</div>
              <div className="stat-note">
                <Link href="/notifications" style={{ color: "var(--accent)" }}>
                  Open Notification Centre
                </Link>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">
                <span>Saved guides</span>
                <Bookmark size={15} aria-hidden="true" />
              </div>
              <div className="stat-value">{savedItems.length}</div>
              <div className="stat-note">From Discover directory</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">
                <span>Recent actions</span>
                <Activity size={15} aria-hidden="true" />
              </div>
              <div className="stat-value">{activity.length}</div>
              <div className="stat-note">Logged securely</div>
            </div>
          </div>

          {/* New Reminder Drawer Form */}
          {showForm && (
            <div className="card fade-in">
              <h2 className="card-title mb-md">Create a reminder</h2>
              <form className="form-stack" onSubmit={handleCreateReminder}>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="rem-title">Reminder title</label>
                    <input
                      id="rem-title"
                      className="input"
                      placeholder="Renew vehicle insurance"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="rem-due">Due date &amp; time</label>
                    <input
                      id="rem-due"
                      type="datetime-local"
                      className="input"
                      value={dueAt}
                      onChange={(e) => setDueAt(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="rem-notes">Notes (optional)</label>
                  <textarea
                    id="rem-notes"
                    className="textarea"
                    style={{ minHeight: 74 }}
                    placeholder="Add policy number, link, or checklist details..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="rem-repeat">Repeat</label>
                    <select
                      id="rem-repeat"
                      className="select"
                      value={repeatRule}
                      onChange={(e) =>
                        setRepeatRule(
                          e.target.value as "none" | "daily" | "weekly" | "monthly"
                        )
                      }
                    >
                      <option value="none">One time</option>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="rem-priority">Priority</label>
                    <select
                      id="rem-priority"
                      className="select"
                      value={priority}
                      onChange={(e) =>
                        setPriority(
                          e.target.value as "low" | "normal" | "high" | "urgent"
                        )
                      }
                    >
                      <option value="low">Low</option>
                      <option value="normal">Normal</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>

                <div className="row-gap">
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={notifyInApp}
                      onChange={(e) => setNotifyInApp(e.target.checked)}
                    />
                    <span>In-app alert</span>
                  </label>
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={notifyPush}
                      onChange={(e) => setNotifyPush(e.target.checked)}
                    />
                    <span>Browser push</span>
                  </label>
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={notifyEmail}
                      onChange={(e) => setNotifyEmail(e.target.checked)}
                    />
                    <span>Email reminder</span>
                  </label>
                </div>

                <div className="row-gap">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={savingReminder}
                  >
                    {savingReminder ? "Saving..." : "Save reminder"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Main Dashboard Two-Column Layout */}
          <div className="dashboard-layout">
            <div className="stack-lg">
              {/* Upcoming Reminders */}
              <div className="card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Upcoming reminders</h2>
                    <p className="card-subtitle">
                      Manage due dates and mark tasks complete.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setShowForm(true)}
                  >
                    <Plus size={14} aria-hidden="true" />
                    Add
                  </button>
                </div>

                {reminders.length === 0 ? (
                  <p className="muted" style={{ fontSize: 14 }}>
                    No reminders yet. Add your first renewal, bill, or appointment
                    reminder above.
                  </p>
                ) : (
                  <div className="list-stack">
                    {reminders.map((r) => (
                      <div key={r.id} className="list-row">
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div className="row-gap">
                            <button
                              type="button"
                              className={`icon-btn`}
                              style={{ width: 28, height: 28 }}
                              onClick={() => void toggleReminderComplete(r)}
                              aria-label={
                                r.status === "completed"
                                  ? `Mark ${r.title} active`
                                  : `Mark ${r.title} completed`
                              }
                            >
                              {r.status === "completed" && (
                                <Check size={14} aria-hidden="true" />
                              )}
                            </button>
                            <strong
                              style={{
                                fontSize: 14.5,
                                textDecoration:
                                  r.status === "completed" ? "line-through" : "none",
                                opacity: r.status === "completed" ? 0.65 : 1,
                              }}
                            >
                              {r.title}
                            </strong>
                            <StatusBadge variant={severityVariant(r.priority)}>
                              {r.priority}
                            </StatusBadge>
                          </div>
                          {r.notes && (
                            <p className="secondary mt-sm" style={{ fontSize: 13 }}>
                              {r.notes}
                            </p>
                          )}
                          <p className="muted mt-sm mono" style={{ fontSize: 12 }}>
                            Due {formatDateTime(r.due_at)}
                            {r.repeat_rule !== "none" ? ` · repeats ${r.repeat_rule}` : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => void deleteReminder(r)}
                          aria-label={`Delete reminder ${r.title}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Saved Information */}
              <div className="card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Saved information</h2>
                    <p className="card-subtitle">
                      Your bookmarked guides and resources.
                    </p>
                  </div>
                  <Link href="/discover" className="btn btn-ghost btn-sm">
                    Browse Discover
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>

                {savedItems.length === 0 ? (
                  <p className="muted" style={{ fontSize: 14 }}>
                    You have not saved any items yet. Bookmark helpful guides inside
                    Discover.
                  </p>
                ) : (
                  <div className="list-stack">
                    {savedItems.map((s) => (
                      <div key={s.id} className="list-row">
                        <div>
                          <strong style={{ fontSize: 14.5 }}>{s.title}</strong>
                          <p className="secondary mt-sm" style={{ fontSize: 13 }}>
                            {s.summary}
                          </p>
                        </div>
                        <Link
                          href={s.url || "/discover"}
                          className="btn btn-secondary btn-sm"
                        >
                          Open
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Notifications, Activity, Quick Actions */}
            <div className="stack-lg">
              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">Recent notifications</h2>
                  <Link href="/notifications" className="btn btn-ghost btn-sm">
                    View all
                  </Link>
                </div>
                {recentNotifications.length === 0 ? (
                  <p className="muted" style={{ fontSize: 14 }}>
                    No notifications yet.
                  </p>
                ) : (
                  <div className="list-stack">
                    {recentNotifications.map((n) => (
                      <div key={n.id} className="list-row">
                        <div>
                          <div className="row-gap">
                            {!n.is_read && <span className="unread-dot" aria-label="Unread" />}
                            <strong style={{ fontSize: 14 }}>{n.title}</strong>
                          </div>
                          <p className="secondary mt-sm" style={{ fontSize: 13 }}>
                            {n.message}
                          </p>
                          <p className="muted mt-sm mono" style={{ fontSize: 11.5 }}>
                            {formatRelativeTime(n.created_at)} · {n.category}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="card">
                <h2 className="card-title mb-md">Quick actions</h2>
                <div className="stack-sm">
                  <Link href="/notifications#preferences" className="btn btn-secondary" style={{ justifyContent: "space-between" }}>
                    <span>Manage alert preferences</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  <Link href="/community#submit" className="btn btn-secondary" style={{ justifyContent: "space-between" }}>
                    <span>Submit community resource</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  <Link href="/profile" className="btn btn-secondary" style={{ justifyContent: "space-between" }}>
                    <span>Update profile &amp; privacy</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  <Link href="/help" className="btn btn-secondary" style={{ justifyContent: "space-between" }}>
                    <span>Get support</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="card">
                <h2 className="card-title mb-md">Recent activity</h2>
                {activity.length === 0 ? (
                  <p className="muted" style={{ fontSize: 14 }}>
                    No recent activity recorded yet.
                  </p>
                ) : (
                  <div className="list-stack">
                    {activity.map((a) => (
                      <div key={a.id} className="list-row" style={{ padding: "10px 0" }}>
                        <span className="secondary" style={{ fontSize: 13 }}>
                          {a.description}
                        </span>
                        <span className="muted mono" style={{ fontSize: 11.5, whiteSpace: "nowrap" }}>
                          {formatRelativeTime(a.created_at)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
