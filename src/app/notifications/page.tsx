"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Bell,
  BellOff,
  CheckCheck,
  CheckCircle2,
  Mail,
  Send,
  Settings2,
  Smartphone,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  isPushSupported,
  subscribeBrowserPush,
  unsubscribeBrowserPush,
} from "@/lib/notifications/push-client";
import type {
  NotificationCategory,
  NotificationDeliveryLog,
  NotificationItem,
  NotificationPreferences,
} from "@/types/database";
import { EmptyState, LoadingRows } from "@/components/EmptyState";
import { StatusBadge, severityVariant } from "@/components/StatusBadge";
import { formatDateTime, formatRelativeTime } from "@/lib/format";

const CATEGORIES: Array<{ value: NotificationCategory | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "reminder", label: "Reminders" },
  { value: "announcement", label: "Announcements" },
  { value: "community", label: "Community" },
  { value: "service", label: "Services" },
  { value: "security", label: "Security" },
  { value: "system", label: "System" },
];

export default function NotificationsPage() {
  const { user, loading: authLoading, supabaseConfigured, refreshUnreadCount } =
    useAuth();

  const [tab, setTab] = useState<"inbox" | "preferences" | "delivery">("inbox");
  const [readFilter, setReadFilter] = useState<"all" | "unread" | "read">("all");
  const [catFilter, setCatFilter] = useState<NotificationCategory | "all">("all");

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [prefs, setPrefs] = useState<NotificationPreferences | null>(null);
  const [logs, setLogs] = useState<NotificationDeliveryLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [testing, setTesting] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!supabaseConfigured || !user) {
      setLoading(false);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setLoading(true);
    setError(null);

    const [notifRes, prefRes, logRes] = await Promise.all([
      supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("notification_preferences")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("notification_delivery_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(30),
    ]);

    if (notifRes.error) setError(notifRes.error.message);
    setNotifications((notifRes.data as NotificationItem[]) || []);
    setLogs((logRes.data as NotificationDeliveryLog[]) || []);

    if (prefRes.data) {
      setPrefs(prefRes.data as NotificationPreferences);
    } else {
      setPrefs({
        user_id: user.id,
        in_app_enabled: true,
        push_enabled: false,
        email_enabled: true,
        category_system: true,
        category_reminder: true,
        category_announcement: true,
        category_community: true,
        category_security: true,
        category_service: true,
        digest_frequency: "instant",
        quiet_hours_enabled: false,
        quiet_hours_start: "22:00",
        quiet_hours_end: "07:00",
        push_permission_state: "default",
        consent_updated_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }

    setLoading(false);
  }, [supabaseConfigured, user]);

  useEffect(() => {
    if (authLoading) return;
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      void loadAll();
      if (typeof window !== "undefined" && window.location.hash === "#preferences") {
        setTab("preferences");
      }
    });
    return () => {
      active = false;
    };
  }, [authLoading, loadAll]);

  // Real-time subscription for live notification inbox updates
  useEffect(() => {
    if (!supabaseConfigured || !user) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const channel = supabase
      .channel(`inbox-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const incoming = payload.new as NotificationItem;
          setNotifications((prev) =>
            prev.some((n) => n.id === incoming.id) ? prev : [incoming, ...prev]
          );
          void refreshUnreadCount();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabaseConfigured, user, refreshUnreadCount]);

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (readFilter === "unread" && n.is_read) return false;
      if (readFilter === "read" && !n.is_read) return false;
      if (catFilter !== "all" && n.category !== catFilter) return false;
      return true;
    });
  }, [notifications, readFilter, catFilter]);

  const unreadTotal = notifications.filter((n) => !n.is_read).length;

  async function markRead(id: string, read = true) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;

    const { error: updErr } = await supabase
      .from("notifications")
      .update({
        is_read: read,
        read_at: read ? new Date().toISOString() : null,
      })
      .eq("id", id)
      .eq("user_id", user.id);

    if (updErr) {
      setError(updErr.message);
      return;
    }

    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id
          ? { ...n, is_read: read, read_at: read ? new Date().toISOString() : null }
          : n
      )
    );
    await refreshUnreadCount();
  }

  async function markAllRead() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;

    const { error: updErr } = await supabase
      .from("notifications")
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq("user_id", user.id)
      .eq("is_read", false);

    if (updErr) {
      setError(updErr.message);
      return;
    }

    setNotifications((prev) =>
      prev.map((n) => ({ ...n, is_read: true, read_at: n.read_at || new Date().toISOString() }))
    );
    await refreshUnreadCount();
    setStatusMsg("All notifications marked as read.");
  }

  async function removeNotification(id: string) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;

    const { error: delErr } = await supabase
      .from("notifications")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (delErr) {
      setError(delErr.message);
      return;
    }

    setNotifications((prev) => prev.filter((n) => n.id !== id));
    await refreshUnreadCount();
  }

  async function savePreferences() {
    if (!prefs || !user) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setSavingPrefs(true);
    setError(null);
    setStatusMsg(null);

    const { error: saveErr } = await supabase
      .from("notification_preferences")
      .upsert(
        {
          ...prefs,
          user_id: user.id,
          consent_updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

    setSavingPrefs(false);
    if (saveErr) {
      setError(saveErr.message);
    } else {
      setStatusMsg("Notification preferences saved.");
    }
  }

  async function handleToggleBrowserPush() {
    if (!prefs) return;
    setError(null);
    setStatusMsg(null);
    setPushBusy(true);

    if (prefs.push_enabled) {
      const res = await unsubscribeBrowserPush();
      setPushBusy(false);
      if (!res.ok) {
        setError(res.error || "Could not disable browser push.");
        return;
      }
      setPrefs({ ...prefs, push_enabled: false });
      setStatusMsg("Browser push notifications disabled for this device.");
    } else {
      const res = await subscribeBrowserPush();
      setPushBusy(false);
      if (!res.ok) {
        setError(res.error || "Could not enable browser push.");
        if (res.permission === "denied") {
          setPrefs({ ...prefs, push_enabled: false, push_permission_state: "denied" });
        }
        return;
      }
      setPrefs({ ...prefs, push_enabled: true, push_permission_state: "granted" });
      setStatusMsg("Browser push subscription enabled and saved.");
    }
  }

  async function sendTestNotification() {
    setTesting(true);
    setError(null);
    setStatusMsg(null);

    const res = await fetch("/api/notifications/send-test", { method: "POST" });
    const body = await res.json().catch(() => ({}));
    setTesting(false);

    if (!res.ok) {
      setError(body.error || "Test notification failed.");
      return;
    }

    const summary = Array.isArray(body.results)
      ? body.results
          .map((r: { channel: string; status: string }) => `${r.channel}: ${r.status}`)
          .join(" · ")
      : "Dispatched";
    setStatusMsg(`Test notification processed (${summary}).`);
    await loadAll();
    await refreshUnreadCount();
  }

  if (!supabaseConfigured) {
    return (
      <div className="section fade-in">
        <div className="container-narrow">
          <EmptyState
            icon={<AlertCircle size={22} />}
            title="Connect Supabase to activate the Notification Centre"
            description="Real-time alerts, preference storage, browser Web Push subscriptions, and delivery logs require Supabase PostgreSQL."
            action={
              <Link href="/help#setup" className="btn btn-primary">
                Setup guide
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

  if (!user) {
    return (
      <div className="section fade-in">
        <div className="container-narrow">
          <EmptyState
            icon={<UserCheck size={22} />}
            title="Sign in to view your notifications"
            description="Read real-time updates, configure push/email channels, and inspect delivery history."
            action={
              <Link href="/auth/login?next=/notifications" className="btn btn-primary">
                Sign in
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
              <span className="eyebrow">Notification Centre</span>
              <h1 className="page-title">Alerts &amp; delivery preferences</h1>
              <p className="page-lead">
                Real-time inbox with strict permission-based channel controls, quiet
                hours, and transparent delivery logs.
              </p>
            </div>
            <div className="row-gap">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={testing}
                onClick={() => void sendTestNotification()}
              >
                <Send size={15} aria-hidden="true" />
                {testing ? "Sending..." : "Send test alert"}
              </button>
              {unreadTotal > 0 && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => void markAllRead()}
                >
                  <CheckCheck size={15} aria-hidden="true" />
                  Mark all read ({unreadTotal})
                </button>
              )}
            </div>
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
          {statusMsg && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={17} aria-hidden="true" />
              <span>{statusMsg}</span>
            </div>
          )}

          <div className="tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "inbox"}
              className={`tab-btn ${tab === "inbox" ? "active" : ""}`}
              onClick={() => setTab("inbox")}
            >
              <Bell size={15} aria-hidden="true" />
              Inbox &amp; History ({notifications.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "preferences"}
              className={`tab-btn ${tab === "preferences" ? "active" : ""}`}
              onClick={() => setTab("preferences")}
            >
              <Settings2 size={15} aria-hidden="true" />
              Preferences &amp; Push
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "delivery"}
              className={`tab-btn ${tab === "delivery" ? "active" : ""}`}
              onClick={() => setTab("delivery")}
            >
              <Mail size={15} aria-hidden="true" />
              Delivery Logs ({logs.length})
            </button>
          </div>

          {/* Inbox Tab */}
          {tab === "inbox" && (
            <div className="stack-md">
              <div className="row-between">
                <div className="chip-row">
                  {(["all", "unread", "read"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      className={`chip ${readFilter === f ? "active" : ""}`}
                      onClick={() => setReadFilter(f)}
                    >
                      {f === "all" ? "All" : f === "unread" ? `Unread (${unreadTotal})` : "Read"}
                    </button>
                  ))}
                </div>
                <select
                  aria-label="Filter notifications by category"
                  className="select"
                  style={{ width: 180 }}
                  value={catFilter}
                  onChange={(e) =>
                    setCatFilter(e.target.value as NotificationCategory | "all")
                  }
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              {filtered.length === 0 ? (
                <EmptyState
                  icon={<BellOff size={22} />}
                  title="No notifications match this filter"
                  description="New alerts appear here in real time as reminders come due or announcements are published."
                />
              ) : (
                <div className="surface" style={{ overflow: "hidden" }}>
                  {filtered.map((n) => (
                    <div
                      key={n.id}
                      className={`notif-row ${!n.is_read ? "unread" : ""}`}
                    >
                      <div style={{ display: "flex", gap: 12, flex: 1, minWidth: 0 }}>
                        {!n.is_read && (
                          <span className="unread-dot" aria-label="Unread notification" />
                        )}
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div className="row-gap">
                            <strong style={{ fontSize: 15 }}>{n.title}</strong>
                            <StatusBadge variant="neutral">{n.category}</StatusBadge>
                            {n.priority !== "normal" && (
                              <StatusBadge variant={severityVariant(n.priority)}>
                                {n.priority}
                              </StatusBadge>
                            )}
                          </div>
                          <p className="secondary mt-sm" style={{ fontSize: 14 }}>
                            {n.message}
                          </p>
                          <div className="row-gap mt-sm">
                            <span className="muted mono" style={{ fontSize: 12 }}>
                              {formatRelativeTime(n.created_at)}
                            </span>
                            {n.action_url && (
                              <Link
                                href={n.action_url}
                                style={{
                                  fontSize: 12.5,
                                  color: "var(--accent)",
                                  fontWeight: 600,
                                }}
                              >
                                Open link
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="row-gap">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => void markRead(n.id, !n.is_read)}
                        >
                          {n.is_read ? "Mark unread" : "Mark read"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => void removeNotification(n.id)}
                          aria-label={`Delete ${n.title}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Preferences Tab */}
          {tab === "preferences" && prefs && (
            <div className="grid-2" style={{ alignItems: "start" }}>
              <div className="card stack-md">
                <h2 className="card-title">Delivery channels</h2>
                <p className="muted" style={{ fontSize: 13.5 }}>
                  Notifications are only sent on channels you explicitly authorize.
                </p>

                <div>
                  <div className="switch-row">
                    <div>
                      <div className="switch-label">In-app notifications</div>
                      <div className="switch-desc">
                        Instant updates inside your Notification Centre inbox.
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={prefs.in_app_enabled}
                      className="toggle"
                      onClick={() =>
                        setPrefs({ ...prefs, in_app_enabled: !prefs.in_app_enabled })
                      }
                    />
                  </div>

                  <div className="switch-row">
                    <div>
                      <div className="switch-label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <Smartphone size={15} aria-hidden="true" />
                        Browser push notifications
                      </div>
                      <div className="switch-desc">
                        {isPushSupported()
                          ? `Requires browser permission (current: ${prefs.push_permission_state}).`
                          : "Web Push is not supported in this browser."}
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm ${prefs.push_enabled ? "btn-danger" : "btn-primary"}`}
                      disabled={pushBusy || !isPushSupported()}
                      onClick={() => void handleToggleBrowserPush()}
                    >
                      {pushBusy
                        ? "Working..."
                        : prefs.push_enabled
                        ? "Disable push"
                        : "Enable push"}
                    </button>
                  </div>

                  <div className="switch-row">
                    <div>
                      <div className="switch-label">Email notifications</div>
                      <div className="switch-desc">
                        Delivered via configured email provider (Resend) to{" "}
                        <span className="mono">{user.email}</span>.
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={prefs.email_enabled}
                      className="toggle"
                      onClick={() =>
                        setPrefs({ ...prefs, email_enabled: !prefs.email_enabled })
                      }
                    />
                  </div>
                </div>

                <div className="form-grid-2 mt-sm">
                  <div className="field">
                    <label htmlFor="pref-digest">Digest cadence</label>
                    <select
                      id="pref-digest"
                      className="select"
                      value={prefs.digest_frequency}
                      onChange={(e) =>
                        setPrefs({
                          ...prefs,
                          digest_frequency: e.target.value as
                            | "instant"
                            | "daily"
                            | "weekly"
                            | "never",
                        })
                      }
                    >
                      <option value="instant">Instant</option>
                      <option value="daily">Daily summary</option>
                      <option value="weekly">Weekly summary</option>
                      <option value="never">No digests</option>
                    </select>
                  </div>
                </div>

                <div className="switch-row" style={{ borderTop: "1px solid var(--border)", paddingTop: 14 }}>
                  <div>
                    <div className="switch-label">Quiet hours</div>
                    <div className="switch-desc">
                      Defer non-urgent push and email alerts during rest hours.
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={prefs.quiet_hours_enabled}
                    className="toggle"
                    onClick={() =>
                      setPrefs({
                        ...prefs,
                        quiet_hours_enabled: !prefs.quiet_hours_enabled,
                      })
                    }
                  />
                </div>

                {prefs.quiet_hours_enabled && (
                  <div className="form-grid-2">
                    <div className="field">
                      <label htmlFor="qh-start">Start time</label>
                      <input
                        id="qh-start"
                        type="time"
                        className="input"
                        value={prefs.quiet_hours_start}
                        onChange={(e) =>
                          setPrefs({ ...prefs, quiet_hours_start: e.target.value })
                        }
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="qh-end">End time</label>
                      <input
                        id="qh-end"
                        type="time"
                        className="input"
                        value={prefs.quiet_hours_end}
                        onChange={(e) =>
                          setPrefs({ ...prefs, quiet_hours_end: e.target.value })
                        }
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="card stack-md">
                <h2 className="card-title">Category subscriptions</h2>
                <p className="muted" style={{ fontSize: 13.5 }}>
                  Choose exactly which types of notifications you want to receive.
                </p>

                <div>
                  {(
                    [
                      ["category_reminder", "Reminders", "Personal due dates and renewals."],
                      ["category_announcement", "Announcements", "Platform updates and releases."],
                      ["category_community", "Community", "Moderation updates and community news."],
                      ["category_service", "Services", "Civic and everyday utility advisories."],
                      ["category_security", "Security", "Password changes and account protection."],
                      ["category_system", "System", "Core account and onboarding alerts."],
                    ] as const
                  ).map(([key, label, desc]) => (
                    <div key={key} className="switch-row">
                      <div>
                        <div className="switch-label">{label}</div>
                        <div className="switch-desc">{desc}</div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={prefs[key]}
                        className="toggle"
                        onClick={() => setPrefs({ ...prefs, [key]: !prefs[key] })}
                      />
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={savingPrefs}
                  onClick={() => void savePreferences()}
                >
                  {savingPrefs ? "Saving..." : "Save preferences"}
                </button>
              </div>
            </div>
          )}

          {/* Delivery Logs Tab */}
          {tab === "delivery" && (
            <div className="stack-md">
              <p className="secondary" style={{ fontSize: 14 }}>
                Recent delivery attempts across in-app, browser push, and email
                channels—including skips from preferences or quiet hours and any
                provider errors.
              </p>

              {logs.length === 0 ? (
                <EmptyState
                  icon={<Mail size={22} />}
                  title="No delivery logs yet"
                  description="Trigger a test alert above to verify delivery status logging across your configured channels."
                />
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Channel</th>
                        <th>Status</th>
                        <th>Provider</th>
                        <th>Detail / Error</th>
                        <th>Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {logs.map((log) => (
                        <tr key={log.id}>
                          <td className="mono">{log.channel}</td>
                          <td>
                            <StatusBadge variant={severityVariant(log.status)}>
                              {log.status}
                            </StatusBadge>
                          </td>
                          <td>{log.provider}</td>
                          <td className="secondary">{log.error_message || "Delivered cleanly"}</td>
                          <td className="mono muted" style={{ whiteSpace: "nowrap" }}>
                            {formatDateTime(log.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
