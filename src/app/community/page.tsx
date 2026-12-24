"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Flag,
  Megaphone,
  Send,
  Users,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  EDITORIAL_ANNOUNCEMENTS,
  EDITORIAL_CATEGORIES,
} from "@/lib/data/editorial";
import type { Announcement, Category, Submission } from "@/types/database";
import { EmptyState, LoadingRows } from "@/components/EmptyState";
import { StatusBadge, severityVariant } from "@/components/StatusBadge";
import { ReportModal } from "@/components/ReportModal";
import { formatDate, isSafeHttpUrl } from "@/lib/format";
import { submissionSchema } from "@/lib/validation";

export default function CommunityPage() {
  const { user, supabaseConfigured } = useAuth();

  const [tab, setTab] = useState<"updates" | "submissions" | "submit">("updates");
  const [announcements, setAnnouncements] = useState<Announcement[]>(
    supabaseConfigured ? [] : EDITORIAL_ANNOUNCEMENTS
  );
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [categories, setCategories] = useState<Category[]>(
    supabaseConfigured ? [] : EDITORIAL_CATEGORIES
  );
  const [loading, setLoading] = useState(supabaseConfigured);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Submission form
  const [categoryId, setCategoryId] = useState("");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [details, setDetails] = useState("");
  const [location, setLocation] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Report modal state
  const [reportTarget, setReportTarget] = useState<{
    type: "announcement" | "submission";
    id: string;
    label: string;
  } | null>(null);

  const loadCommunity = useCallback(async () => {
    if (!supabaseConfigured) {
      setAnnouncements(EDITORIAL_ANNOUNCEMENTS);
      setCategories(EDITORIAL_CATEGORIES);
      setSubmissions([]);
      setLoading(false);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setLoading(true);
    setError(null);

    const [annRes, subRes, catRes] = await Promise.all([
      supabase
        .from("announcements")
        .select("*, category:categories(id, slug, name)")
        .eq("status", "published")
        .order("is_pinned", { ascending: false })
        .order("published_at", { ascending: false })
        .limit(30),
      supabase
        .from("submissions")
        .select("*, category:categories(id, slug, name)")
        .order("created_at", { ascending: false })
        .limit(40),
      supabase
        .from("categories")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
    ]);

    if (annRes.error || subRes.error) {
      setError(annRes.error?.message || subRes.error?.message || "Failed to load community feed.");
    }

    setAnnouncements((annRes.data as Announcement[]) || []);
    setSubmissions((subRes.data as Submission[]) || []);
    setCategories((catRes.data as Category[]) || []);
    setLoading(false);
  }, [supabaseConfigured]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      void loadCommunity();
      if (typeof window !== "undefined" && window.location.hash === "#submit") {
        setTab("submit");
      }
    });
    return () => {
      active = false;
    };
  }, [loadCommunity]);

  async function handleSubmission(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const parsed = submissionSchema.safeParse({
      category_id: categoryId,
      title,
      summary,
      details,
      location,
      external_url: externalUrl,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please review your submission.");
      return;
    }

    if (!supabaseConfigured) {
      setError(
        "Supabase is not connected yet. Connect your project environment variables to submit community resources."
      );
      return;
    }

    if (!user) {
      setError("Please sign in before submitting a community resource.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setSubmitting(true);
    const { error: insError } = await supabase.from("submissions").insert({
      user_id: user.id,
      category_id: parsed.data.category_id || null,
      title: parsed.data.title,
      summary: parsed.data.summary,
      details: parsed.data.details,
      location: parsed.data.location || null,
      external_url: parsed.data.external_url || null,
      status: "pending",
    });

    if (insError) {
      setSubmitting(false);
      setError(insError.message);
      return;
    }

    await supabase.from("user_activity").insert({
      user_id: user.id,
      action: "submission.created",
      entity_type: "submission",
      description: `Submitted community resource "${parsed.data.title}" for review`,
    });

    setSubmitting(false);
    setTitle("");
    setSummary("");
    setDetails("");
    setLocation("");
    setExternalUrl("");
    setSuccessMsg(
      "Thank you! Your submission is now pending moderator review before public display."
    );
    await loadCommunity();
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="container">
          <div className="page-header-row">
            <div>
              <span className="eyebrow">Community</span>
              <h1 className="page-title">Announcements &amp; shared resources</h1>
              <p className="page-lead">
                Read platform notices, explore moderator-approved community
                resources, submit helpful local updates, or report anything outdated.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setTab("submit")}
            >
              <Send size={15} aria-hidden="true" />
              Submit a resource
            </button>
          </div>
        </div>
      </div>

      <section className="section-tight">
        <div className="container stack-md">
          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={17} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
          {successMsg && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={17} aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "updates"}
              className={`tab-btn ${tab === "updates" ? "active" : ""}`}
              onClick={() => setTab("updates")}
            >
              <Megaphone size={15} aria-hidden="true" />
              Announcements ({announcements.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "submissions"}
              className={`tab-btn ${tab === "submissions" ? "active" : ""}`}
              onClick={() => setTab("submissions")}
            >
              <Users size={15} aria-hidden="true" />
              Community Resources ({submissions.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "submit"}
              className={`tab-btn ${tab === "submit" ? "active" : ""}`}
              onClick={() => setTab("submit")}
            >
              <Send size={15} aria-hidden="true" />
              Share a Resource
            </button>
          </div>

          {loading ? (
            <LoadingRows count={3} />
          ) : tab === "updates" ? (
            announcements.length === 0 ? (
              <EmptyState
                icon={<Megaphone size={22} />}
                title="No announcements yet"
                description="Official releases, service advisories, and maintenance notices will appear here."
              />
            ) : (
              <div className="stack-md">
                {announcements.map((a) => (
                  <article key={a.id} className="card stack-sm">
                    <div className="row-between">
                      <div className="row-gap">
                        <StatusBadge variant={severityVariant(a.severity)}>
                          {a.severity}
                        </StatusBadge>
                        {a.is_pinned && <StatusBadge variant="accent">Pinned</StatusBadge>}
                        {a.category?.name && (
                          <StatusBadge variant="neutral">{a.category.name}</StatusBadge>
                        )}
                      </div>
                      <span className="muted mono" style={{ fontSize: 12 }}>
                        {formatDate(a.published_at || a.created_at)}
                      </span>
                    </div>
                    <h2 style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>
                      {a.title}
                    </h2>
                    <p className="secondary" style={{ fontSize: 14.5 }}>
                      {a.body || a.summary}
                    </p>
                    <div
                      className="row-between mt-sm"
                      style={{ paddingTop: 12, borderTop: "1px solid var(--border)" }}
                    >
                      <div>
                        {a.action_url && isSafeHttpUrl(a.action_url) && (
                          <Link href={a.action_url} className="btn btn-secondary btn-sm">
                            {a.action_label || "Open resource"}
                          </Link>
                        )}
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() =>
                          setReportTarget({
                            type: "announcement",
                            id: a.id,
                            label: a.title,
                          })
                        }
                      >
                        <Flag size={13} aria-hidden="true" />
                        Report
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : tab === "submissions" ? (
            submissions.length === 0 ? (
              <EmptyState
                icon={<Users size={22} />}
                title="No community submissions yet"
                description="Share a useful local guide, civic link, or public workshop to help others."
                action={
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setTab("submit")}
                  >
                    Submit the first resource
                  </button>
                }
              />
            ) : (
              <div className="grid-2">
                {submissions.map((s) => (
                  <article key={s.id} className="card stack-sm">
                    <div className="row-between">
                      <StatusBadge variant={severityVariant(s.status)}>
                        {s.status}
                      </StatusBadge>
                      <span className="muted mono" style={{ fontSize: 12 }}>
                        {formatDate(s.created_at)}
                      </span>
                    </div>
                    <h2 style={{ fontSize: 17, fontWeight: 700 }}>{s.title}</h2>
                    <p className="secondary" style={{ fontSize: 14 }}>
                      {s.summary}
                    </p>
                    <p className="muted" style={{ fontSize: 13.5 }}>
                      {s.details}
                    </p>
                    {s.review_note && (
                      <div className="alert alert-info" style={{ fontSize: 12.5 }}>
                        <span>Moderator note: {s.review_note}</span>
                      </div>
                    )}
                    <div
                      className="row-between mt-sm"
                      style={{ paddingTop: 10, borderTop: "1px solid var(--border)" }}
                    >
                      <span className="muted" style={{ fontSize: 12.5 }}>
                        {s.category?.name || "Community"}
                        {s.location ? ` · ${s.location}` : ""}
                      </span>
                      <div className="row-gap">
                        {s.external_url && isSafeHttpUrl(s.external_url) && (
                          <a
                            href={s.external_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-ghost btn-sm"
                          >
                            Visit
                            <ExternalLink size={13} aria-hidden="true" />
                          </a>
                        )}
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() =>
                            setReportTarget({
                              type: "submission",
                              id: s.id,
                              label: s.title,
                            })
                          }
                        >
                          <Flag size={13} aria-hidden="true" />
                          Report
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : (
            <div className="card" style={{ maxWidth: 740 }}>
              <h2 className="card-title">Submit a community update or resource</h2>
              <p className="secondary mt-sm mb-md" style={{ fontSize: 14 }}>
                Every submission is reviewed by administrators before appearing
                publicly to keep information reliable and spam-free.
              </p>

              {!user && supabaseConfigured && (
                <div className="alert alert-info mb-md">
                  <AlertCircle size={17} aria-hidden="true" />
                  <span>
                    Please{" "}
                    <Link
                      href="/auth/login?next=/community"
                      style={{ fontWeight: 600, textDecoration: "underline" }}
                    >
                      sign in
                    </Link>{" "}
                    to submit a community resource.
                  </span>
                </div>
              )}

              <form className="form-stack" onSubmit={handleSubmission}>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="sub-title">Title</label>
                    <input
                      id="sub-title"
                      className="input"
                      placeholder="Local Digital Help Desk Schedule"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="sub-cat">Category</label>
                    <select
                      id="sub-cat"
                      className="select"
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                    >
                      <option value="">Select category...</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="sub-summary">Short summary</label>
                  <input
                    id="sub-summary"
                    className="input"
                    placeholder="One clear sentence describing how this helps people."
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="sub-details">Full details</label>
                  <textarea
                    id="sub-details"
                    className="textarea"
                    placeholder="Include timings, steps, eligibility, or verification details..."
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    required
                  />
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="sub-location">Location / Region (optional)</label>
                    <input
                      id="sub-location"
                      className="input"
                      placeholder="Pune, India / Online"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="sub-url">Reference URL (optional)</label>
                    <input
                      id="sub-url"
                      type="url"
                      className="input"
                      placeholder="https://..."
                      value={externalUrl}
                      onChange={(e) => setExternalUrl(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting}
                  >
                    <Send size={15} aria-hidden="true" />
                    {submitting ? "Submitting..." : "Submit for review"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </section>

      <ReportModal
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        targetType={reportTarget?.type || "other"}
        targetId={reportTarget?.id}
        targetLabel={reportTarget?.label}
      />
    </div>
  );
}
