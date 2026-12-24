"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Mail } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { forgotPasswordSchema } from "@/lib/validation";

export default function ForgotPasswordPage() {
  const { supabaseConfigured } = useAuth();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Enter a valid email.");
      return;
    }

    if (!supabaseConfigured) {
      setError(
        "Supabase is not configured yet. Connect your project environment variables to send password recovery emails."
      );
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Authentication service is unavailable.");
      return;
    }

    setSubmitting(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      parsed.data.email,
      {
        redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
      }
    );
    setSubmitting(false);

    if (resetError) {
      setError(resetError.message);
      return;
    }

    setSent(true);
  }

  return (
    <div className="auth-shell fade-in">
      <div className="auth-card">
        <span className="eyebrow">Account Recovery</span>
        <h1>Reset your password</h1>
        <p className="auth-sub">
          Enter your registered email address and we will send a secure recovery
          link.
        </p>

        {sent ? (
          <div className="stack-md">
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={17} aria-hidden="true" />
              <span>
                If an account matches <strong>{email}</strong>, a password reset
                link has been sent. Check your inbox and spam folder.
              </span>
            </div>
            <Link href="/auth/login" className="btn btn-secondary">
              Back to sign in
            </Link>
          </div>
        ) : (
          <form className="form-stack" onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={17} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div className="field">
              <label htmlFor="forgot-email">Email address</label>
              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: "100%" }}
              disabled={submitting}
            >
              <Mail size={16} aria-hidden="true" />
              {submitting ? "Sending link..." : "Send recovery link"}
            </button>
          </form>
        )}

        <p className="secondary mt-lg" style={{ fontSize: 13.5, textAlign: "center" }}>
          Remembered your password?{" "}
          <Link href="/auth/login" style={{ color: "var(--accent)", fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
