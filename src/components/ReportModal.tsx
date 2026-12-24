"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Flag, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { reportSchema } from "@/lib/validation";

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  targetType:
    | "announcement"
    | "directory_item"
    | "submission"
    | "user"
    | "platform_issue"
    | "other";
  targetId?: string;
  targetLabel?: string;
}

const REASONS = [
  "Outdated or inaccurate information",
  "Broken or unsafe external link",
  "Spam or promotional content",
  "Accessibility or usability issue",
  "Safety or privacy concern",
  "Other",
];

export function ReportModal({
  open,
  onClose,
  targetType,
  targetId,
  targetLabel,
}: ReportModalProps) {
  const { user, supabaseConfigured } = useAuth();
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");
  const [email, setEmail] = useState(user?.email || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = reportSchema.safeParse({
      target_type: targetType,
      target_id: targetId || "",
      reason,
      details,
      reporter_email: email || user?.email || "",
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please review the form fields.");
      return;
    }

    if (!supabaseConfigured) {
      setError(
        "Supabase is not connected yet. Connect your project environment variables to persist moderation reports."
      );
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Database client unavailable.");
      return;
    }

    setSubmitting(true);
    const { error: insertError } = await supabase.from("reports").insert({
      reporter_id: user?.id ?? null,
      reporter_email: parsed.data.reporter_email || user?.email || null,
      target_type: parsed.data.target_type,
      target_id: parsed.data.target_id || null,
      reason: parsed.data.reason,
      details: parsed.data.details,
    });

    setSubmitting(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setSuccess(true);
    setDetails("");
  }

  function handleClose() {
    setError(null);
    setSuccess(false);
    onClose();
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="modal-card fade-in">
        <div className="row-between mb-md">
          <div className="row-gap">
            <Flag size={18} aria-hidden="true" />
            <h2 id="report-modal-title" style={{ fontSize: 18, fontWeight: 700 }}>
              Submit a report
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={handleClose}
            aria-label="Close report dialog"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        {targetLabel && (
          <p className="secondary mb-md" style={{ fontSize: 13.5 }}>
            Reporting: <strong>{targetLabel}</strong>
          </p>
        )}

        {success ? (
          <div className="stack-md">
            <div className="alert alert-success">
              <CheckCircle2 size={17} aria-hidden="true" />
              <span>
                Thank you. Your report has been recorded in the moderation queue for
                administrator review.
              </span>
            </div>
            <button type="button" className="btn btn-primary" onClick={handleClose}>
              Done
            </button>
          </div>
        ) : (
          <form className="form-stack" onSubmit={handleSubmit}>
            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={17} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div className="field">
              <label htmlFor="report-reason">Reason</label>
              <select
                id="report-reason"
                className="select"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                {REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            {!user && (
              <div className="field">
                <label htmlFor="report-email">Your email (optional)</label>
                <input
                  id="report-email"
                  type="email"
                  className="input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="report-details">Details</label>
              <textarea
                id="report-details"
                className="textarea"
                placeholder="Describe what needs attention so reviewers can verify and respond quickly..."
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                required
              />
            </div>

            <div className="row-between">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit report"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
