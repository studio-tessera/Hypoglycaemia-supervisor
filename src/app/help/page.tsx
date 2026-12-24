"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flag,
  HelpCircle,
  Search,
  Send,
  Terminal,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { EDITORIAL_FAQS } from "@/lib/data/editorial";
import type { FaqItem } from "@/types/database";
import { ReportModal } from "@/components/ReportModal";
import { supportTicketSchema } from "@/lib/validation";

export default function HelpPage() {
  const { user, profile, supabaseConfigured } = useAuth();

  const [faqs, setFaqs] = useState<FaqItem[]>(
    supabaseConfigured ? [] : EDITORIAL_FAQS
  );
  const [faqQuery, setFaqQuery] = useState("");
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    EDITORIAL_FAQS[0]?.id ?? null
  );

  // Support / Feedback form
  const [name, setName] = useState(profile?.full_name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [type, setType] = useState<"support" | "issue" | "feedback">("support");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      if (profile?.full_name && !name) setName(profile.full_name);
      if (user?.email && !email) setEmail(user.email);
    });
  }, [profile, user, name, email]);

  const loadFaqs = useCallback(async () => {
    if (!supabaseConfigured) {
      setFaqs(EDITORIAL_FAQS);
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("faqs")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true });
    if (data && data.length > 0) {
      setFaqs(data as FaqItem[]);
      setOpenFaqId(data[0].id);
    } else {
      setFaqs(EDITORIAL_FAQS);
    }
  }, [supabaseConfigured]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void loadFaqs();
    });
    return () => {
      active = false;
    };
  }, [loadFaqs]);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return faqs;
    return faqs.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [faqs, faqQuery]);

  async function handleSubmitTicket(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSent(null);

    const parsed = supportTicketSchema.safeParse({
      name,
      email,
      type,
      subject,
      message,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please review the form fields.");
      return;
    }

    if (!supabaseConfigured) {
      setError(
        "Supabase is not connected yet. Configure .env.local to save support requests and feedback to PostgreSQL."
      );
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setSubmitting(true);
    const { error: insErr } = await supabase.from("support_tickets").insert({
      user_id: user?.id ?? null,
      name: parsed.data.name,
      email: parsed.data.email,
      type: parsed.data.type,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });
    setSubmitting(false);

    if (insErr) {
      setError(insErr.message);
      return;
    }

    setSubject("");
    setMessage("");
    setSent(
      "Your request has been logged. Our support team will follow up at the email provided."
    );
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="container">
          <div className="page-header-row">
            <div>
              <span className="eyebrow">Help Centre</span>
              <h1 className="page-title">Answers, support &amp; feedback</h1>
              <p className="page-lead">
                Find clear guidance on notifications, privacy, and accounts—or
                send a support request, report a bug, or share feedback.
              </p>
            </div>
            <button
              id="report"
              type="button"
              className="btn btn-secondary"
              onClick={() => setReportOpen(true)}
            >
              <Flag size={15} aria-hidden="true" />
              Report an issue
            </button>
          </div>
        </div>
      </div>

      <section className="section-tight">
        <div className="container stack-lg">
          {/* FAQs */}
          <div className="stack-md">
            <div className="row-between">
              <div className="row-gap">
                <HelpCircle size={19} aria-hidden="true" />
                <h2 style={{ fontSize: 22, fontWeight: 700 }}>
                  Frequently asked questions
                </h2>
              </div>
              <div className="search-wrap" style={{ maxWidth: 320 }}>
                <Search size={16} aria-hidden="true" />
                <label htmlFor="faq-search" className="sr-only">
                  Search FAQs
                </label>
                <input
                  id="faq-search"
                  type="search"
                  className="input"
                  placeholder="Search FAQs..."
                  value={faqQuery}
                  onChange={(e) => setFaqQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="faq-list">
              {filteredFaqs.length === 0 ? (
                <div style={{ padding: 24, textAlign: "center" }}>
                  <p className="muted">No FAQ entries match &ldquo;{faqQuery}&rdquo;.</p>
                </div>
              ) : (
                filteredFaqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div key={faq.id} className="faq-item">
                      <button
                        type="button"
                        className="faq-trigger"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      >
                        <span>{faq.question}</span>
                        {isOpen ? (
                          <ChevronUp size={17} aria-hidden="true" />
                        ) : (
                          <ChevronDown size={17} aria-hidden="true" />
                        )}
                      </button>
                      {isOpen && <div className="faq-answer">{faq.answer}</div>}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Contact Support & Feedback Form */}
          <div id="contact" className="grid-2" style={{ alignItems: "start" }}>
            <div className="card stack-md">
              <div>
                <h2 className="card-title">Contact support or share feedback</h2>
                <p className="secondary mt-sm" style={{ fontSize: 14 }}>
                  Submissions are persisted in the <span className="mono">support_tickets</span>{" "}
                  table and visible to platform administrators.
                </p>
              </div>

              {error && (
                <div className="alert alert-error" role="alert">
                  <AlertCircle size={17} aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}
              {sent && (
                <div className="alert alert-success" role="status">
                  <CheckCircle2 size={17} aria-hidden="true" />
                  <span>{sent}</span>
                </div>
              )}

              <form className="form-stack" onSubmit={handleSubmitTicket}>
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="help-name">Your name</label>
                    <input
                      id="help-name"
                      className="input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="help-email">Email address</label>
                    <input
                      id="help-email"
                      type="email"
                      className="input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="help-type">Request type</label>
                    <select
                      id="help-type"
                      className="select"
                      value={type}
                      onChange={(e) =>
                        setType(e.target.value as "support" | "issue" | "feedback")
                      }
                    >
                      <option value="support">Contact support</option>
                      <option value="issue">Technical issue</option>
                      <option value="feedback">Product feedback</option>
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="help-subject">Subject</label>
                    <input
                      id="help-subject"
                      className="input"
                      placeholder="Brief summary..."
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="help-message">Message</label>
                  <textarea
                    id="help-message"
                    className="textarea"
                    placeholder="Share details so we can help quickly..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  <Send size={15} aria-hidden="true" />
                  {submitting ? "Sending..." : "Send message"}
                </button>
              </form>
            </div>

            {/* Setup & Integration Guide */}
            <div id="setup" className="card stack-md">
              <div className="row-gap">
                <Terminal size={18} aria-hidden="true" />
                <h2 className="card-title">Supabase &amp; Notification Setup</h2>
              </div>
              <p className="secondary" style={{ fontSize: 14 }}>
                To connect a live PostgreSQL database, Realtime alerts, Web Push,
                and Email delivery:
              </p>
              <ol
                className="secondary stack-sm"
                style={{ fontSize: 13.5, paddingLeft: 18, margin: 0 }}
              >
                <li>
                  Create a Supabase project and run the SQL migrations in{" "}
                  <span className="mono">supabase/migrations/</span> in order
                  (<span className="mono">0001</span> → <span className="mono">0003</span>).
                </li>
                <li>
                  Copy <span className="mono">.env.example</span> to{" "}
                  <span className="mono">.env.local</span> and set{" "}
                  <span className="mono">NEXT_PUBLIC_SUPABASE_URL</span>,{" "}
                  <span className="mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</span>, and
                  server-only <span className="mono">SUPABASE_SERVICE_ROLE_KEY</span>.
                </li>
                <li>
                  Optional: generate VAPID keys with{" "}
                  <span className="mono">npx web-push generate-vapid-keys</span> for
                  browser push, and set <span className="mono">RESEND_API_KEY</span>{" "}
                  for email delivery.
                </li>
                <li>
                  Grant your first admin account by inserting a row into{" "}
                  <span className="mono">public.admin_roles</span> with role{" "}
                  <span className="mono">super_admin</span> in the Supabase SQL Editor.
                </li>
              </ol>
              <p className="muted" style={{ fontSize: 12.5 }}>
                Check live backend readiness anytime at{" "}
                <a href="/api/health" style={{ color: "var(--accent)", textDecoration: "underline" }}>
                  /api/health
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="platform_issue"
        targetLabel="MANAK INSPIRE Platform"
      />
    </div>
  );
}
