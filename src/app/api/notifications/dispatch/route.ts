import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedContext } from "@/lib/auth";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { dispatchNotificationToUser } from "@/lib/notifications/dispatch";
import type { NotificationChannel } from "@/types/database";

function nextDueDate(currentIso: string, rule: string): string | null {
  const date = new Date(currentIso);
  if (Number.isNaN(date.getTime())) return null;
  if (rule === "daily") date.setUTCDate(date.getUTCDate() + 1);
  else if (rule === "weekly") date.setUTCDate(date.getUTCDate() + 7);
  else if (rule === "monthly") date.setUTCMonth(date.getUTCMonth() + 1);
  else return null;
  return date.toISOString();
}

export async function POST(request: NextRequest) {
  const dispatchSecret = process.env.NOTIFICATION_DISPATCH_SECRET;
  const authHeader = request.headers.get("authorization");
  const authorizedByCron =
    Boolean(dispatchSecret) && authHeader === `Bearer ${dispatchSecret}`;

  let authorizedByAdmin = false;
  if (!authorizedByCron) {
    const ctx = await getAuthenticatedContext();
    authorizedByAdmin = Boolean(ctx.user && ctx.adminRole);
  }

  if (!authorizedByCron && !authorizedByAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const adminClient = getSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is required for background dispatch." },
      { status: 503 }
    );
  }

  const nowIso = new Date().toISOString();
  let jobsProcessed = 0;
  let remindersDispatched = 0;

  // 1. Process due scheduled notification jobs
  const { data: dueJobs } = await adminClient
    .from("scheduled_notification_jobs")
    .select("*")
    .eq("status", "scheduled")
    .lte("scheduled_for", nowIso)
    .order("scheduled_for", { ascending: true })
    .limit(10);

  for (const job of dueJobs || []) {
    await adminClient
      .from("scheduled_notification_jobs")
      .update({ status: "processing" })
      .eq("id", job.id);

    try {
      let recipientRows: Array<{ id: string; email: string | null }> = [];

      if (job.audience_type === "single_user" && job.target_user_id) {
        const { data: p } = await adminClient
          .from("profiles")
          .select("id, email")
          .eq("id", job.target_user_id)
          .maybeSingle();
        if (p) recipientRows = [p];
      } else if (job.audience_type === "admins") {
        const { data: roles } = await adminClient
          .from("admin_roles")
          .select("user_id");
        const ids = (roles || []).map((r) => r.user_id as string);
        if (ids.length > 0) {
          const { data: ps } = await adminClient
            .from("profiles")
            .select("id, email")
            .in("id", ids);
          recipientRows = ps || [];
        }
      } else {
        const { data: ps } = await adminClient
          .from("profiles")
          .select("id, email")
          .eq("is_suspended", false)
          .limit(500);
        recipientRows = ps || [];
      }

      let deliveredCount = 0;
      let failedCount = 0;
      const channels = (job.channels as NotificationChannel[]) || ["in_app"];

      for (const recipient of recipientRows) {
        const outcome = await dispatchNotificationToUser(adminClient, {
          userId: recipient.id,
          userEmail: recipient.email,
          title: job.title,
          message: job.message,
          category: job.category,
          priority: job.priority,
          actionUrl: job.action_url,
          channels,
          jobId: job.id,
          createdBy: job.created_by,
        });

        const hasDelivered = outcome.results.some((r) => r.status === "delivered");
        const hasFailed = outcome.results.some((r) => r.status === "failed");
        if (hasDelivered) deliveredCount += 1;
        else if (hasFailed) failedCount += 1;
      }

      await adminClient
        .from("scheduled_notification_jobs")
        .update({
          status: "completed",
          recipient_count: recipientRows.length,
          delivered_count: deliveredCount,
          failed_count: failedCount,
          dispatched_at: new Date().toISOString(),
        })
        .eq("id", job.id);

      jobsProcessed += 1;
    } catch (err) {
      await adminClient
        .from("scheduled_notification_jobs")
        .update({
          status: "failed",
          error_summary: err instanceof Error ? err.message : "Dispatch failed",
        })
        .eq("id", job.id);
    }
  }

  // 2. Process due active user reminders
  const { data: dueReminders } = await adminClient
    .from("reminders")
    .select("*")
    .eq("status", "active")
    .lte("due_at", nowIso)
    .is("last_notified_at", null)
    .limit(50);

  for (const rem of dueReminders || []) {
    const channels: NotificationChannel[] = [];
    if (rem.notify_in_app) channels.push("in_app");
    if (rem.notify_push) channels.push("push");
    if (rem.notify_email) channels.push("email");

    if (channels.length > 0) {
      await dispatchNotificationToUser(adminClient, {
        userId: rem.user_id,
        title: `Reminder: ${rem.title}`,
        message: rem.notes || `Your scheduled reminder "${rem.title}" is due now.`,
        category: "reminder",
        priority: rem.priority,
        actionUrl: "/dashboard",
        channels,
      });
      remindersDispatched += 1;
    }

    const nextDue = nextDueDate(rem.due_at, rem.repeat_rule);
    if (nextDue) {
      await adminClient
        .from("reminders")
        .update({ due_at: nextDue, last_notified_at: null })
        .eq("id", rem.id);
    } else {
      await adminClient
        .from("reminders")
        .update({ last_notified_at: nowIso })
        .eq("id", rem.id);
    }
  }

  return NextResponse.json({
    ok: true,
    jobsProcessed,
    remindersDispatched,
    processedAt: new Date().toISOString(),
  });
}
