import { NextResponse } from "next/server";
import {
  isEmailConfigured,
  isServiceRoleConfigured,
  isSupabaseConfigured,
  isWebPushConfigured,
} from "@/lib/config";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabaseConfigured = isSupabaseConfigured();
  let dbReachable = false;

  if (supabaseConfigured) {
    try {
      const supabase = await getSupabaseServerClient();
      if (supabase) {
        const { error } = await supabase
          .from("categories")
          .select("id", { count: "exact", head: true });
        dbReachable = !error;
      }
    } catch {
      dbReachable = false;
    }
  }

  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    services: {
      supabase_configured: supabaseConfigured,
      database_reachable: dbReachable,
      service_role_configured: isServiceRoleConfigured(),
      web_push_configured: isWebPushConfigured(),
      email_configured: isEmailConfigured(),
    },
  });
}
