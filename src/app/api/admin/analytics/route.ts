import { NextResponse } from "next/server";
import { getAuthenticatedContext } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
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

  const supabase = ctx.supabase;
  const [
    usersRes,
    remindersRes,
    announcementsRes,
    pendingSubsRes,
    openReportsRes,
    openTicketsRes,
    pushSubsRes,
    deliveredRes,
    failedRes,
    skippedRes,
    notifsRes,
  ] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase
      .from("reminders")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    supabase
      .from("announcements")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("submissions")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("reports")
      .select("id", { count: "exact", head: true })
      .in("status", ["open", "reviewing"]),
    supabase
      .from("support_tickets")
      .select("id", { count: "exact", head: true })
      .in("status", ["open", "in_progress"]),
    supabase
      .from("push_subscriptions")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    supabase
      .from("notification_delivery_logs")
      .select("id", { count: "exact", head: true })
      .eq("status", "delivered"),
    supabase
      .from("notification_delivery_logs")
      .select("id", { count: "exact", head: true })
      .eq("status", "failed"),
    supabase
      .from("notification_delivery_logs")
      .select("id", { count: "exact", head: true })
      .eq("status", "skipped"),
    supabase.from("notifications").select("id", { count: "exact", head: true }),
  ]);

  return NextResponse.json({
    totalUsers: usersRes.count ?? 0,
    activeReminders: remindersRes.count ?? 0,
    publishedAnnouncements: announcementsRes.count ?? 0,
    pendingSubmissions: pendingSubsRes.count ?? 0,
    openReports: openReportsRes.count ?? 0,
    openTickets: openTicketsRes.count ?? 0,
    activePushSubscriptions: pushSubsRes.count ?? 0,
    totalNotifications: notifsRes.count ?? 0,
    delivery: {
      delivered: deliveredRes.count ?? 0,
      failed: failedRes.count ?? 0,
      skipped: skippedRes.count ?? 0,
    },
  });
}
