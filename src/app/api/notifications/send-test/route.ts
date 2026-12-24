import { NextResponse } from "next/server";
import { getSupabaseAdminClient, getSupabaseServerClient } from "@/lib/supabase/server";
import { dispatchNotificationToUser } from "@/lib/notifications/dispatch";

export async function POST() {
  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const adminClient = getSupabaseAdminClient();
  if (!adminClient) {
    // Fallback strictly to in-app notification using the user's own session
    const { data: inserted, error } = await supabase
      .from("notifications")
      .insert({
        user_id: user.id,
        title: "Test Notification",
        message:
          "In-app real-time delivery is working. Add SUPABASE_SERVICE_ROLE_KEY, VAPID keys, and RESEND_API_KEY on the server to test browser push and email delivery logs.",
        category: "system",
        priority: "normal",
        action_url: "/notifications",
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      notificationId: inserted.id,
      results: [
        { channel: "in_app", status: "delivered", provider: "supabase-db" },
        {
          channel: "push",
          status: "skipped",
          provider: "web-push",
          error: "SUPABASE_SERVICE_ROLE_KEY not configured on server.",
        },
        {
          channel: "email",
          status: "skipped",
          provider: "resend",
          error: "SUPABASE_SERVICE_ROLE_KEY not configured on server.",
        },
      ],
    });
  }

  const result = await dispatchNotificationToUser(adminClient, {
    userId: user.id,
    userEmail: user.email,
    title: "MANAK INSPIRE — Test Notification",
    message:
      "This test verifies your active notification preferences across in-app, browser push, and email channels.",
    category: "system",
    priority: "normal",
    actionUrl: "/notifications",
    channels: ["in_app", "push", "email"],
    bypassQuietHours: true,
    createdBy: user.id,
  });

  return NextResponse.json({ ok: true, ...result });
}
