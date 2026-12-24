"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, LogIn } from "lucide-react";
import { Suspense } from "react";
import { useAuth } from "@/components/AuthProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { loginSchema } from "@/lib/validation";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";
  const { supabaseConfigured } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Check your credentials.");
      return;
    }

    if (!supabaseConfigured) {
      setError(
        "Supabase is not configured yet. Add your project URL and anon key to .env.local to sign in."
      );
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Authentication service is unavailable.");
      return;
    }

    setSubmitting(true);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    setSubmitting(false);

    if (authError) {
      setError(authError.message);
      return;
    }

    const safeNext =
      nextPath.startsWith("/") && !nextPath.startsWith("//")
        ? nextPath
        : "/dashboard";
    router.push(safeNext);
    router.refresh();
  }

  return (
    <div className="auth-shell fade-in">
      <div className="auth-card">
        <span className="eyebrow">Welcome back</span>
        <h1>Sign in to MANAK INSPIRE</h1>
        <p className="auth-sub">
          Access your dashboard, reminders, saved guides, and notification controls.
        </p>

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={17} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="field">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <div className="row-between">
              <label htmlFor="login-password">Password</label>
              <Link
                href="/auth/forgot-password"
                style={{ fontSize: 12.5, color: "var(--accent)", fontWeight: 600 }}
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              className="input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: "100%" }}
            disabled={submitting}
          >
            <LogIn size={16} aria-hidden="true" />
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="secondary mt-lg" style={{ fontSize: 13.5, textAlign: "center" }}>
          New to MANAK INSPIRE?{" "}
          <Link href="/auth/register" style={{ color: "var(--accent)", fontWeight: 600 }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="auth-shell"><div className="skeleton" style={{ width: 400, height: 320 }} /></div>}>
      <LoginFormInner />
    </Suspense>
  );
}
