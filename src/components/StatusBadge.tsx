import type { ReactNode } from "react";

type Variant = "neutral" | "accent" | "success" | "warning" | "danger" | "info";

export function StatusBadge({
  variant = "neutral",
  children,
}: {
  variant?: Variant;
  children: ReactNode;
}) {
  return <span className={`badge badge-${variant}`}>{children}</span>;
}

export function severityVariant(severity: string): Variant {
  switch (severity) {
    case "important":
    case "urgent":
    case "high":
    case "failed":
    case "rejected":
      return "danger";
    case "advisory":
    case "maintenance":
    case "pending":
    case "reviewing":
    case "snoozed":
    case "skipped":
      return "warning";
    case "published":
    case "approved":
    case "delivered":
    case "completed":
    case "resolved":
      return "success";
    case "info":
    case "active":
    case "in_progress":
    case "scheduled":
      return "info";
    default:
      return "neutral";
  }
}
