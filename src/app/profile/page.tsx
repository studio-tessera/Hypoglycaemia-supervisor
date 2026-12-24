"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  KeyRound,
  LogOut,
  Save,
  Shield,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useTheme } from "@/components/ThemeProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { profileSchema } from "@/lib/validation";
import { EmptyState, LoadingRows } from "@/components/EmptyState";
import { getInitials } from "@/lib/format";

const TIMEZONES = [
  "UTC",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Australia/Sydney",
];

export default function ProfilePage() {
  const router = useRouter();
  const { user, profile, loading, supabaseConfigured, refreshProfile, signOut } =
    useAuth();
  const { setTheme } = useTheme();

  const [fullName, setFullName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [themePref, setThemePref] = useState<"light" | "dark" | "system">("system");
  const [visibility, setVisibility] = useState<"private" | "community">("private");
  const [analyticsConsent, setAnalyticsConsent] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);

  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    queueMicrotask(() => {
      setFullName(profile.full_name || "");
      setDisplayName(profile.display_name || "");
      setPhone(profile.phone || "");
      setLocation(profile.location || "");
      setBio(profile.bio || "");
      setTimezone(profile.timezone || "UTC");
      setThemePref(profile.theme_preference || "system");
      setVisibility(profile.profile_visibility || "private");
      setAnalyticsConsent(Boolean(profile.analytics_consent));
      setMarketingConsent(Boolean(profile.marketing_consent));
    });
  }, [profile]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const parsed = profileSchema.safeParse({
      full_name: fullName,
      display_name: displayName,
      phone,
      location,
      bio,
      timezone,
      theme_preference: themePref,
      profile_visibility: visibility,
      analytics_consent: analyticsConsent,
      marketing_consent: marketingConsent,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check your profile fields.");
      return;
    }

    if (!user) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setSaving(true);
    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        full_name: parsed.data.full_name,
        display_name: parsed.data.display_name || null,
        phone: parsed.data.phone || null,
        location: parsed.data.location || null,
        bio: parsed.data.bio || null,
        timezone: parsed.data.timezone,
        theme_preference: parsed.data.theme_preference,
        profile_visibility: parsed.data.profile_visibility,
        analytics_consent: parsed.data.analytics_consent,
        marketing_consent: parsed.data.marketing_consent,
      })
      .eq("id", user.id);

    if (updateError) {
      setSaving(false);
      setError(updateError.message);
      return;
    }

    if (parsed.data.theme_preference === "light" || parsed.data.theme_preference === "dark") {
      setTheme(parsed.data.theme_preference);
    }

    await supabase.from("user_activity").insert({
      user_id: user.id,
      action: "profile.updated",
      entity_type: "profile",
      entity_id: user.id,
      description: "Updated profile and privacy preferences",
    });

    await refreshProfile();
    setSaving(false);
    setMessage("Profile and privacy preferences saved.");
  }

  async function handleExportData() {
    if (!user) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setExporting(true);
    setError(null);
    const [pRes, rRes, sRes, nRes, prefRes, actRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase.from("reminders").select("*").eq("user_id", user.id),
      supabase.from("saved_items").select("*").eq("user_id", user.id),
      supabase.from("notifications").select("*").eq("user_id", user.id),
      supabase.from("notification_preferences").select("*").eq("user_id", user.id).maybeSingle(),
      supabase.from("user_activity").select("*").eq("user_id", user.id),
    ]);

    const exportPayload = {
      exported_at: new Date().toISOString(),
      account_email: user.email,
      profile: pRes.data,
      notification_preferences: prefRes.data,
      reminders: rRes.data || [],
      saved_items: sRes.data || [],
      notifications: nRes.data || [],
      activity: actRes.data || [],
    };

    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `manak-inspire-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExporting(false);
    setMessage("Your personal data export has been downloaded.");
  }

  async function handleSendPasswordReset() {
    if (!user?.email) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setError(null);
    setMessage(null);

    const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
      user.email,
      {
        redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
      }
    );
    if (resetErr) setError(resetErr.message);
    else setMessage(`Password reset link sent to ${user.email}.`);
  }

  if (!supabaseConfigured) {
    return (
      <div className="section fade-in">
        <div className="container-narrow">
          <EmptyState
            icon={<AlertCircle size={22} />}
            title="Connect Supabase to manage your profile"
            description="Profiles, privacy controls, consent timestamps, and data exports are backed by Supabase Auth and PostgreSQL."
            action={
              <Link href="/help#setup" className="btn btn-primary">
                Setup guide
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container-narrow section-tight">
        <LoadingRows count={3} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="section fade-in">
        <div className="container-narrow">
          <EmptyState
            icon={<UserCheck size={22} />}
            title="Sign in to access your Profile"
            description="Update your personal details, privacy preferences, consent settings, and password."
            action={
              <Link href="/auth/login?next=/profile" className="btn btn-primary">
                Sign in
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="container-narrow">
          <div className="page-header-row">
            <div className="row-gap" style={{ gap: 16 }}>
              <span
                className="avatar-circle"
                style={{ width: 52, height: 52, fontSize: 18 }}
              >
                {getInitials(fullName || displayName, user.email)}
              </span>
              <div>
                <span className="eyebrow" style={{ marginBottom: 4 }}>
                  Profile &amp; Privacy
                </span>
                <h1 className="page-title" style={{ fontSize: "1.65rem" }}>
                  {displayName || fullName || "Your Account"}
                </h1>
                <p className="muted mono" style={{ fontSize: 13 }}>
                  {user.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={async () => {
                await signOut();
                router.push("/");
              }}
            >
              <LogOut size={15} aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      </div>

      <section className="section-tight">
        <div className="container-narrow stack-lg">
          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={17} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
          {message && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={17} aria-hidden="true" />
              <span>{message}</span>
            </div>
          )}

          <form className="stack-lg" onSubmit={handleSave}>
            <div className="card stack-md">
              <h2 className="card-title">Personal information</h2>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="prof-fullname">Full name</label>
                  <input
                    id="prof-fullname"
                    className="input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="prof-display">Display name</label>
                  <input
                    id="prof-display"
                    className="input"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="How we greet you"
                  />
                </div>
                <div className="field">
                  <label htmlFor="prof-phone">Phone (optional)</label>
                  <input
                    id="prof-phone"
                    className="input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 ..."
                  />
                </div>
                <div className="field">
                  <label htmlFor="prof-location">City / Region (optional)</label>
                  <input
                    id="prof-location"
                    className="input"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Bengaluru, India"
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="prof-bio">Short bio (optional)</label>
                <textarea
                  id="prof-bio"
                  className="textarea"
                  style={{ minHeight: 84 }}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>
            </div>

            <div className="card stack-md">
              <h2 className="card-title">Account preferences</h2>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="prof-tz">Timezone (used for quiet hours)</label>
                  <select
                    id="prof-tz"
                    className="select"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                  >
                    {TIMEZONES.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="prof-theme">Theme preference</label>
                  <select
                    id="prof-theme"
                    className="select"
                    value={themePref}
                    onChange={(e) =>
                      setThemePref(e.target.value as "light" | "dark" | "system")
                    }
                  >
                    <option value="system">Match device</option>
                    <option value="light">Light theme</option>
                    <option value="dark">Dark theme</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="card stack-md">
              <div className="row-gap">
                <Shield size={18} aria-hidden="true" />
                <h2 className="card-title">Privacy &amp; consent controls</h2>
              </div>

              <div className="field">
                <label htmlFor="prof-visibility">Profile visibility</label>
                <select
                  id="prof-visibility"
                  className="select"
                  value={visibility}
                  onChange={(e) =>
                    setVisibility(e.target.value as "private" | "community")
                  }
                >
                  <option value="private">Private (only you and administrators)</option>
                  <option value="community">Community display name visible on submissions</option>
                </select>
              </div>

              <div>
                <div className="switch-row">
                  <div>
                    <div className="switch-label">Usage analytics consent</div>
                    <div className="switch-desc">
                      Help improve platform reliability with aggregated feature metrics.
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={analyticsConsent}
                    className="toggle"
                    onClick={() => setAnalyticsConsent((v) => !v)}
                  />
                </div>

                <div className="switch-row">
                  <div>
                    <div className="switch-label">Optional service digest &amp; updates</div>
                    <div className="switch-desc">
                      Receive occasional non-essential product tips and curated highlights.
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={marketingConsent}
                    className="toggle"
                    onClick={() => setMarketingConsent((v) => !v)}
                  />
                </div>
              </div>

              <div>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <Save size={15} aria-hidden="true" />
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          </form>

          {/* Security & Data Ownership */}
          <div className="card stack-md">
            <h2 className="card-title">Security &amp; data portability</h2>
            <div className="row-between">
              <div>
                <strong style={{ fontSize: 14.5 }}>Password recovery</strong>
                <p className="muted" style={{ fontSize: 13 }}>
                  Send a secure reset link to your registered email address.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => void handleSendPasswordReset()}
              >
                <KeyRound size={14} aria-hidden="true" />
                Send reset link
              </button>
            </div>
            <div className="row-between" style={{ paddingTop: 12, borderTop: "1px solid var(--border)" }}>
              <div>
                <strong style={{ fontSize: 14.5 }}>Export your data</strong>
                <p className="muted" style={{ fontSize: 13 }}>
                  Download your profile, reminders, saved items, preferences, and activity as JSON.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={exporting}
                onClick={() => void handleExportData()}
              >
                <Download size={14} aria-hidden="true" />
                {exporting ? "Preparing..." : "Download JSON"}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
