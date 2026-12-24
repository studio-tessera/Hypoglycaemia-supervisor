import { sendNotification, setVapidDetails } from "web-push";
import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  NotificationCategory,
  NotificationChannel,
  NotificationPriority,
} from "@/types/database";
import { getAppUrl, isEmailConfigured, isWebPushConfigured } from "@/lib/config";
import { isWithinQuietHours } from "@/lib/format";

export interface DispatchPayload {
  userId: string;
  userEmail?: string | null;
  title: string;
  message: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  actionUrl?: string | null;
  channels: NotificationChannel[];
  jobId?: string | null;
  createdBy?: string | null;
  bypassQuietHours?: boolean;
}

export interface ChannelResult {
  channel: NotificationChannel;
  status: "delivered" | "failed" | "skipped";
  provider: string;
  error?: string;
}

let vapidInitialized = false;

function ensureVapidConfigured(): boolean {
  if (!isWebPushConfigured()) return false;
  if (!vapidInitialized) {
    setVapidDetails(
      process.env.VAPID_SUBJECT || "mailto:support@manakinspire.org",
      process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
      process.env.VAPID_PRIVATE_KEY!
    );
    vapidInitialized = true;
  }
  return true;
}

function getCategoryAllowed(
  prefs: Record<string, unknown> | null,
  category: NotificationCategory
): boolean {
  if (!prefs) return true;
  const key = `category_${category}`;
  if (typeof prefs[key] === "boolean") {
    return prefs[key] as boolean;
  }
  return true;
}

function getCurrentHHMMInTimezone(timezone: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: timezone || "UTC",
    }).format(new Date());
  } catch {
    const now = new Date();
    return `${String(now.getUTCHours()).padStart(2, "0")}:${String(
      now.getUTCMinutes()
    ).padStart(2, "0")}`;
  }
}

async function sendEmailViaResend(params: {
  to: string;
  title: string;
  message: string;
  actionUrl?: string | null;
}): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY is not configured." };
  }

  const from =
    process.env.EMAIL_FROM || "MANAK INSPIRE <notifications@manakinspire.org>";
  const resolvedActionUrl = params.actionUrl
    ? params.actionUrl.startsWith("http")
      ? params.actionUrl
      : `${getAppUrl()}${params.actionUrl.startsWith("/") ? "" : "/"}${params.actionUrl}`
    : `${getAppUrl()}/notifications`;

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 28px 24px; color: #162024; background: #fafaf8;">
      <p style="font-size: 12px; font-weight: 700; letter-spacing: 0.08em; color: #0f5c5c; text-transform: uppercase; margin: 0 0 12px;">MANAK INSPIRE</p>
      <h1 style="font-size: 20px; margin: 0 0 12px; line-height: 1.3;">${escapeHtml(params.title)}</h1>
      <p style="font-size: 15px; line-height: 1.6; color: #334248; margin: 0 0 24px;">${escapeHtml(params.message)}</p>
      <a href="${escapeHtml(resolvedActionUrl)}" style="display: inline-block; background: #0f5c5c; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 6px; font-size: 14px; font-weight: 600;">Open in MANAK INSPIRE</a>
      <p style="font-size: 12px; color: #64747b; margin: 28px 0 0; line-height: 1.5;">You are receiving this email because email notifications are enabled in your MANAK INSPIRE Notification Centre preferences.</p>
    </div>
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.title,
        html,
        text: `${params.title}\n\n${params.message}\n\nOpen: ${resolvedActionUrl}`,
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      return { ok: false, error: `Resend HTTP ${res.status}: ${errBody.slice(0, 240)}` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Email dispatch failed.",
    };
  }
}

function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Dispatches a notification across requested channels while strictly honoring
 * user consent, category opt-ins, quiet hours (unless urgent/security/test),
 * and recording delivery status logs for every channel attempt.
 */
export async function dispatchNotificationToUser(
  adminClient: SupabaseClient,
  payload: DispatchPayload
): Promise<{ notificationId: string | null; results: ChannelResult[] }> {
  const results: ChannelResult[] = [];

  const [{ data: prefs }, { data: profile }] = await Promise.all([
    adminClient
      .from("notification_preferences")
      .select("*")
      .eq("user_id", payload.userId)
      .maybeSingle(),
    adminClient
      .from("profiles")
      .select("email, timezone, is_suspended")
      .eq("id", payload.userId)
      .maybeSingle(),
  ]);

  if (profile?.is_suspended) {
    return {
      notificationId: null,
      results: payload.channels.map((channel) => ({
        channel,
        status: "skipped",
        provider: "internal",
        error: "Account is suspended.",
      })),
    };
  }

  const categoryAllowed = getCategoryAllowed(
    prefs as Record<string, unknown> | null,
    payload.category
  );

  const inQuietHours =
    !payload.bypassQuietHours &&
    payload.priority !== "urgent" &&
    payload.category !== "security" &&
    Boolean(prefs?.quiet_hours_enabled) &&
    isWithinQuietHours(
      prefs?.quiet_hours_start || "22:00",
      prefs?.quiet_hours_end || "07:00",
      getCurrentHHMMInTimezone(profile?.timezone || "UTC")
    );

  let notificationId: string | null = null;

  // 1. In-app notification
  if (payload.channels.includes("in_app")) {
    const inAppEnabled = prefs ? Boolean(prefs.in_app_enabled) : true;
    if (!inAppEnabled || !categoryAllowed) {
      results.push({
        channel: "in_app",
        status: "skipped",
        provider: "supabase-db",
        error: !inAppEnabled
          ? "In-app channel disabled by user preference."
          : `Category '${payload.category}' disabled by user preference.`,
      });
    } else {
      const { data: inserted, error } = await adminClient
        .from("notifications")
        .insert({
          user_id: payload.userId,
          title: payload.title,
          message: payload.message,
          category: payload.category,
          priority: payload.priority,
          action_url: payload.actionUrl || "/notifications",
          created_by: payload.createdBy ?? null,
          sent_at: new Date().toISOString(),
        })
        .select("id")
        .single();

      if (error) {
        results.push({
          channel: "in_app",
          status: "failed",
          provider: "supabase-db",
          error: error.message,
        });
      } else {
        notificationId = inserted.id;
        results.push({
          channel: "in_app",
          status: "delivered",
          provider: "supabase-db",
        });
      }
    }
  }

  // 2. Browser Web Push notification
  if (payload.channels.includes("push")) {
    const pushEnabled = Boolean(prefs?.push_enabled);
    if (!pushEnabled || !categoryAllowed) {
      results.push({
        channel: "push",
        status: "skipped",
        provider: "web-push",
        error: !pushEnabled
          ? "Browser push disabled by user preference."
          : `Category '${payload.category}' disabled.`,
      });
    } else if (inQuietHours) {
      results.push({
        channel: "push",
        status: "skipped",
        provider: "web-push",
        error: "Deferred due to user quiet hours.",
      });
    } else if (!ensureVapidConfigured()) {
      results.push({
        channel: "push",
        status: "skipped",
        provider: "web-push",
        error: "VAPID keys are not configured on server.",
      });
    } else {
      const { data: subs } = await adminClient
        .from("push_subscriptions")
        .select("id, endpoint, p256dh, auth")
        .eq("user_id", payload.userId)
        .eq("is_active", true);

      if (!subs || subs.length === 0) {
        results.push({
          channel: "push",
          status: "skipped",
          provider: "web-push",
          error: "No active browser push subscriptions registered.",
        });
      } else {
        let anySent = false;
        let lastError: string | undefined;
        const pushPayload = JSON.stringify({
          id: notificationId,
          title: payload.title,
          body: payload.message,
          url: payload.actionUrl || "/notifications",
          category: payload.category,
        });

        for (const sub of subs) {
          try {
            await sendNotification(
              {
                endpoint: sub.endpoint,
                keys: { p256dh: sub.p256dh, auth: sub.auth },
              },
              pushPayload
            );
            anySent = true;
          } catch (err: unknown) {
            const statusCode =
              typeof err === "object" && err !== null && "statusCode" in err
                ? Number((err as { statusCode?: number }).statusCode)
                : 0;
            const message =
              err instanceof Error ? err.message : "Push delivery error";
            lastError = message;

            // Mark expired/unsubscribed endpoints inactive cleanly
            if (statusCode === 404 || statusCode === 410) {
              await adminClient
                .from("push_subscriptions")
                .update({ is_active: false, last_error: `Expired (${statusCode})` })
                .eq("id", sub.id);
            } else {
              await adminClient
                .from("push_subscriptions")
                .update({ last_error: message.slice(0, 240) })
                .eq("id", sub.id);
            }
          }
        }

        results.push({
          channel: "push",
          status: anySent ? "delivered" : "failed",
          provider: "web-push",
          error: anySent ? undefined : lastError,
        });
      }
    }
  }

  // 3. Email notification
  if (payload.channels.includes("email")) {
    const emailEnabled = prefs ? Boolean(prefs.email_enabled) : true;
    const recipient = payload.userEmail || profile?.email || null;

    if (!emailEnabled || !categoryAllowed) {
      results.push({
        channel: "email",
        status: "skipped",
        provider: "resend",
        error: !emailEnabled
          ? "Email channel disabled by user preference."
          : `Category '${payload.category}' disabled.`,
      });
    } else if (inQuietHours) {
      results.push({
        channel: "email",
        status: "skipped",
        provider: "resend",
        error: "Deferred due to user quiet hours.",
      });
    } else if (!recipient) {
      results.push({
        channel: "email",
        status: "skipped",
        provider: "resend",
        error: "No email address on file for user.",
      });
    } else if (!isEmailConfigured()) {
      results.push({
        channel: "email",
        status: "skipped",
        provider: "resend",
        error: "RESEND_API_KEY is not configured on server.",
      });
    } else {
      const sent = await sendEmailViaResend({
        to: recipient,
        title: payload.title,
        message: payload.message,
        actionUrl: payload.actionUrl,
      });
      results.push({
        channel: "email",
        status: sent.ok ? "delivered" : "failed",
        provider: "resend",
        error: sent.error,
      });
    }
  }

  // Record delivery logs
  if (results.length > 0) {
    const logs = results.map((r) => ({
      notification_id: notificationId,
      job_id: payload.jobId ?? null,
      user_id: payload.userId,
      channel: r.channel,
      status: r.status,
      provider: r.provider,
      recipient_ref:
        r.channel === "email" ? payload.userEmail || profile?.email || null : payload.userId,
      error_message: r.error ?? null,
      delivered_at: r.status === "delivered" ? new Date().toISOString() : null,
    }));
    await adminClient.from("notification_delivery_logs").insert(logs);
  }

  return { notificationId, results };
}
