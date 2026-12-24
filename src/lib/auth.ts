import type { SupabaseClient } from "@supabase/supabase-js";
import type { AdminRoleType } from "@/types/database";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function getAuthenticatedContext() {
  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return { configured: false as const, supabase: null, user: null, adminRole: null };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { configured: true as const, supabase, user: null, adminRole: null };
  }

  const { data: roleRow } = await supabase
    .from("admin_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  return {
    configured: true as const,
    supabase,
    user,
    adminRole: (roleRow?.role as AdminRoleType | undefined) ?? null,
  };
}

export async function logActivity(
  supabase: SupabaseClient,
  params: {
    userId: string;
    action: string;
    entityType: string;
    entityId?: string | null;
    description: string;
    metadata?: Record<string, unknown>;
  }
) {
  await supabase.from("user_activity").insert({
    user_id: params.userId,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId ?? null,
    description: params.description,
    metadata: params.metadata ?? {},
  });
}
