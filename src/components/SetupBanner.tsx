import Link from "next/link";
import { AlertCircle } from "lucide-react";

export function SetupBanner({ configured }: { configured: boolean }) {
  if (configured) return null;

  return (
    <div className="setup-banner" role="status" aria-live="polite">
      <div className="container setup-banner-inner">
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <AlertCircle size={15} aria-hidden="true" />
          <span>
            <strong>Supabase not connected yet.</strong> Public previews are visible.
            Add <span className="mono">NEXT_PUBLIC_SUPABASE_URL</span> and{" "}
            <span className="mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</span> in{" "}
            <span className="mono">.env.local</span> to enable live auth, database
            persistence, and notifications.
          </span>
        </span>
        <Link href="/help#setup">Setup guide</Link>
      </div>
    </div>
  );
}
