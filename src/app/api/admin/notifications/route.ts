import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedContext } from "@/lib/auth";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { dispatchNotificationToUser } from "@/lib/notifications/dispatch";
import { scheduledNotificationSchema } from "@/lib/validation";
import type { NotificationChannel } from "@/types/database";

export async function POST(request: NextRequest) {
  const ctx = await getAuthenticatedContext();
  if (!ctx.configured || !ctx.supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }
  if (!ctx.user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!ctx.adminRole) {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }

  const raw = await request.json().catch(() => null);
  const parsed = scheduledNotificationSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid notification job." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.audience_type === "single_user" && !data.target_user_id) {
    return NextResponse.json(
      { error: "Provide a target user UUID when targeting a single user." },
      { status: 400 }
    );
  }

  const scheduledFor = data.dispatch_now
    ? new Date().toISOString()
    : new Date(data.scheduled_for).toISOString();

  const { data: job, error: insertError } = await ctx.supabase
    .from("scheduled_notification_jobs")
    .insert({
      title: data.title,
      message: data.message,
      category: data.category,
      priority: data.priority,
      action_url: data.action_url || "/notifications",
      channels: data.channels,
      audience_type: data.audience_type,
      target_user_id:
        data.audience_type === "single_user" ? data.target_user_id : null,
      scheduled_for: scheduledFor,
      status: "scheduled",
      created_by: ctx.user.id,
    })
    .select("*")
    .single();

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  if (data.dispatch_now) {
    const adminClient = getSupabaseAdminClient();
    if (adminClient) {
      let recipientRows: Array<{ id: string; email: string | null }> = [];
      if (data.audience_type === "single_user" && data.target_user_id) {
        const { data: p } = await adminClient
          .from("profiles")
          .select("id, email")
          .eq("id", data.target_user_id)
          .maybeSingle();
        if (p) recipientRows = [p];
      } else if (data.audience_type === "admins") {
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
      for (const recipient of recipientRows) {
        const outcome = await dispatchNotificationToUser(adminClient, {
          userId: recipient.id,
          userEmail: recipient.email,
          title: data.title,
          message: data.message,
          category: data.category,
          priority: data.priority,
          actionUrl: data.action_url || "/notifications",
          channels: data.channels as NotificationChannel[],
          jobId: job.id,
          createdBy: ctx.user.id,
        });
        if (outcome.results.some((r) => r.status === "delivered")) deliveredCount += 1;
        else if (outcome.results.some((r) => r.status === "failed")) failedCount += 1;
      }

      const { data: updatedJob } = await adminClient
        .from("scheduled_notification_jobs")
        .update({
          status: "completed",
          recipient_count: recipientRows.length,
          delivered_count: deliveredCount,
          failed_count: failedCount,
          dispatched_at: new Date().toISOString(),
        })
        .eq("id", job.id)
        .select("*")
        .single();

      return NextResponse.json({
        ok: true,
        job: updatedJob || job,
        dispatchedImmediately: true,
      });
    }
  }

  return NextResponse.json({ ok: true, job, dispatchedImmediately: false });
}
