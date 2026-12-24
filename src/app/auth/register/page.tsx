"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, UserPlus } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { registerSchema } from "@/lib/validation";

export default function RegisterPage() {
  const router = useRouter();
  const { supabaseConfigured } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setConfirmMessage(null);

    const parsed = registerSchema.safeParse({
      fullName,
      email,
      password,
      termsAccepted,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please review your details.");
      return;
    }

    if (!supabaseConfigured) {
      setError(
        "Supabase is not configured yet. Connect your project environment variables to register real accounts."
      );
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Authentication service is unavailable.");
      return;
    }

    setSubmitting(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        data: {
          full_name: parsed.data.fullName,
          terms_accepted: parsed.data.termsAccepted,
        },
      },
    });
    setSubmitting(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    if (data.session) {
      router.push("/dashboard");
      router.refresh();
    } else {
      setConfirmMessage(
        "Account created! Please check your email inbox to confirm your address before signing in."
      );
    }
  }

  return (
    <div className="auth-shell fade-in">
      <div className="auth-card">
        <span className="eyebrow">Get started</span>
        <h1>Create your MANAK INSPIRE account</h1>
        <p className="auth-sub">
          Save helpful services, track reminders, and customize alert preferences
          with full privacy control.
        </p>

        {confirmMessage ? (
          <div className="stack-md">
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={17} aria-hidden="true" />
              <span>{confirmMessage}</span>
            </div>
            <Link href="/auth/login" className="btn btn-primary">
              Go to sign in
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
              <label htmlFor="reg-name">Full name</label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                className="input"
                placeholder="Aarav Sharma"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="reg-email">Email address</label>
              <input
                id="reg-email"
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
              <label htmlFor="reg-password">Password</label>
              <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                className="input"
                placeholder="At least 8 characters with letters & numbers"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <span className="field-hint">
                Minimum 8 characters including at least one letter and one number.
              </span>
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
              />
              <span>
                I agree to the{" "}
                <Link href="/terms" style={{ color: "var(--accent)", textDecoration: "underline" }}>
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" style={{ color: "var(--accent)", textDecoration: "underline" }}>
                  Privacy Policy
                </Link>
                , and understand notifications are strictly permission-based.
              </span>
            </label>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: "100%" }}
              disabled={submitting}
            >
              <UserPlus size={16} aria-hidden="true" />
              {submitting ? "Creating account..." : "Create account"}
            </button>
          </form>
        )}

        <p className="secondary mt-lg" style={{ fontSize: 13.5, textAlign: "center" }}>
          Already have an account?{" "}
          <Link href="/auth/login" style={{ color: "var(--accent)", fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
