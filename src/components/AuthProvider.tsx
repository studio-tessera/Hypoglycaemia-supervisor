"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import type { AdminRoleType, Profile } from "@/types/database";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

interface AuthContextValue {
  supabaseConfigured: boolean;
  user: User | null;
  profile: Profile | null;
  adminRole: AdminRoleType | null;
  unreadCount: number;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  refreshUnreadCount: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  supabaseConfigured,
  children,
}: {
  supabaseConfigured: boolean;
  children: ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [adminRole, setAdminRole] = useState<AdminRoleType | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(supabaseConfigured);

  const loadUserDetails = useCallback(async (userId: string) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const [{ data: profileData }, { data: roleData }, { count }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("admin_roles").select("role").eq("user_id", userId).maybeSingle(),
      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("is_read", false),
    ]);

    setProfile((profileData as Profile | null) ?? null);
    setAdminRole((roleData?.role as AdminRoleType | undefined) ?? null);
    setUnreadCount(count ?? 0);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    await loadUserDetails(user.id);
  }, [user, loadUserDetails]);

  const refreshUnreadCount = useCallback(async () => {
    if (!user) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { count } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_read", false);
    setUnreadCount(count ?? 0);
  }, [user]);

  useEffect(() => {
    if (!supabaseConfigured) {
      setLoading(false);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;

    supabase.auth.getUser().then(async ({ data }) => {
      if (!active) return;
      const currentUser = data.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        await loadUserDetails(currentUser.id);
      }
      if (active) setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        await loadUserDetails(nextUser.id);
      } else {
        setProfile(null);
        setAdminRole(null);
        setUnreadCount(0);
      }
      setLoading(false);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [supabaseConfigured, loadUserDetails]);

  // Real-time unread badge subscription
  useEffect(() => {
    if (!supabaseConfigured || !user) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const channel = supabase
      .channel(`unread-badge-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          void refreshUnreadCount();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabaseConfigured, user, refreshUnreadCount]);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setProfile(null);
    setAdminRole(null);
    setUnreadCount(0);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        supabaseConfigured,
        user,
        profile,
        adminRole,
        unreadCount,
        loading,
        refreshProfile,
        refreshUnreadCount,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
