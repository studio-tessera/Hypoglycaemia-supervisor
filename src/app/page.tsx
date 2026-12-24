import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BellRing,
  BookmarkCheck,
  CalendarCheck,
  CheckCircle2,
  Compass,
  HelpCircle,
  Lock,
  MessageSquare,
  ShieldCheck,
  Users,
} from "lucide-react";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import {
  EDITORIAL_ANNOUNCEMENTS,
  EDITORIAL_DIRECTORY_ITEMS,
} from "@/lib/data/editorial";
import type { Announcement, DirectoryItem } from "@/types/database";
import { StatusBadge, severityVariant } from "@/components/StatusBadge";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let announcements: Announcement[] = EDITORIAL_ANNOUNCEMENTS;
  let featuredItems: DirectoryItem[] = EDITORIAL_DIRECTORY_ITEMS.slice(0, 3);
  let usingLiveData = false;

  const supabase = await getSupabaseServerClient();
  if (supabase) {
    const [{ data: annData }, { data: dirData }] = await Promise.all([
      supabase
        .from("announcements")
        .select("*, category:categories(id, slug, name)")
        .eq("status", "published")
        .order("is_pinned", { ascending: false })
        .order("published_at", { ascending: false })
        .limit(3),
      supabase
        .from("directory_items")
        .select("*, category:categories(id, slug, name, icon)")
        .eq("status", "published")
        .eq("is_featured", true)
        .order("save_count", { ascending: false })
        .limit(3),
    ]);

    if (annData) {
      announcements = annData as Announcement[];
      usingLiveData = true;
    }
    if (dirData && dirData.length > 0) {
      featuredItems = dirData as DirectoryItem[];
    }
  }

  return (
    <div className="fade-in">
      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">MANAK INSPIRE Digital Platform</span>
            <h1 className="hero-title">
              Everyday services, calm reminders, and timely alerts in one place.
            </h1>
            <p className="hero-copy">
              Simplify routine planning with a trustworthy information directory,
              personal reminders, community updates, and permission-based
              notifications delivered only on the channels you choose.
            </p>
            <div className="hero-actions">
              <Link href="/auth/register" className="btn btn-primary btn-lg">
                Create free account
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link href="/discover" className="btn btn-secondary btn-lg">
                Explore Discover
              </Link>
            </div>
            <div className="hero-meta">
              <span className="hero-meta-item">
                <ShieldCheck size={16} aria-hidden="true" />
                Consent-first alerts
              </span>
              <span className="hero-meta-item">
                <Lock size={16} aria-hidden="true" />
                Row-level data privacy
              </span>
              <span className="hero-meta-item">
                <CheckCircle2 size={16} aria-hidden="true" />
                Accessible light &amp; dark UI
              </span>
            </div>
          </div>

          <div className="hero-media">
            <Image
              src="/images/hero-inspire.jpg"
              alt="Calm minimalist desk with a deep teal journal, pen, and ceramic cup in morning light"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 48vw"
            />
          </div>
        </div>
      </section>

      {/* Featured Services & Quick Access */}
      <section className="section section-subtle">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Core Services</span>
              <h2>Built for dependable everyday workflows</h2>
              <p>
                Direct access to every service you need to stay informed,
                organized, and in control of your schedule.
              </p>
            </div>
            <Link href="/dashboard" className="btn btn-secondary btn-sm">
              Open Dashboard
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="service-list">
            <Link href="/dashboard" className="card card-interactive">
              <div className="icon-box">
                <CalendarCheck size={20} aria-hidden="true" />
              </div>
              <h3 className="card-title">Personal Reminders</h3>
              <p className="secondary mt-sm" style={{ fontSize: 14 }}>
                Track document renewals, utility bills, health appointments, and
                recurring checklists with priority levels and channel choices.
              </p>
            </Link>

            <Link href="/notifications" className="card card-interactive">
              <div className="icon-box">
                <BellRing size={20} aria-hidden="true" />
              </div>
              <h3 className="card-title">Notification Centre</h3>
              <p className="secondary mt-sm" style={{ fontSize: 14 }}>
                Real-time in-app alerts, optional browser Web Push, and email
                updates backed by quiet hours and delivery logs.
              </p>
            </Link>

            <Link href="/discover" className="card card-interactive">
              <div className="icon-box">
                <Compass size={20} aria-hidden="true" />
              </div>
              <h3 className="card-title">Discover Directory</h3>
              <p className="secondary mt-sm" style={{ fontSize: 14 }}>
                Search curated guides across civic services, digital safety,
                finance deadlines, and household essentials—save what matters.
              </p>
            </Link>

            <Link href="/community" className="card card-interactive">
              <div className="icon-box">
                <Users size={20} aria-hidden="true" />
              </div>
              <h3 className="card-title">Community Hub</h3>
              <p className="secondary mt-sm" style={{ fontSize: 14 }}>
                Read official notices, contribute useful local resources, and
                report outdated entries through moderated review queues.
              </p>
            </Link>

            <Link href="/profile" className="card card-interactive">
              <div className="icon-box">
                <BookmarkCheck size={20} aria-hidden="true" />
              </div>
              <h3 className="card-title">Privacy &amp; Preferences</h3>
              <p className="secondary mt-sm" style={{ fontSize: 14 }}>
                Manage personal information, theme, visibility, consent toggles,
                password recovery, and one-click JSON data export.
              </p>
            </Link>

            <Link href="/help" className="card card-interactive">
              <div className="icon-box">
                <HelpCircle size={20} aria-hidden="true" />
              </div>
              <h3 className="card-title">Help &amp; Support</h3>
              <p className="secondary mt-sm" style={{ fontSize: 14 }}>
                Browse clear answers in our FAQ, report technical issues, send
                feedback, or contact the support team directly.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Important Announcements */}
      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                {usingLiveData ? "Live Announcements" : "Announcements Preview"}
              </span>
              <h2>Important updates &amp; advisories</h2>
              <p>
                Stay current with platform releases, scheduled maintenance, and
                community notices.
              </p>
            </div>
            <Link href="/community" className="btn btn-secondary btn-sm">
              View all updates
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {announcements.length === 0 ? (
            <div className="surface" style={{ padding: 24 }}>
              <p className="secondary">No published announcements at the moment.</p>
            </div>
          ) : (
            <div className="grid-3">
              {announcements.map((item) => (
                <article key={item.id} className="card stack-sm">
                  <div className="row-between">
                    <StatusBadge variant={severityVariant(item.severity)}>
                      {item.severity}
                    </StatusBadge>
                    <span className="muted mono" style={{ fontSize: 12 }}>
                      {formatDate(item.published_at || item.created_at)}
                    </span>
                  </div>
                  <h3 className="card-title" style={{ marginTop: 4 }}>
                    {item.title}
                  </h3>
                  <p className="secondary" style={{ fontSize: 14, flex: 1 }}>
                    {item.summary}
                  </p>
                  <div className="mt-sm">
                    <Link
                      href={item.action_url || "/community"}
                      className="btn btn-ghost btn-sm"
                      style={{ paddingLeft: 0 }}
                    >
                      {item.action_label || "Read details"}
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="section section-subtle">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">How It Works</span>
              <h2>Three straightforward steps to stay ahead</h2>
            </div>
          </div>
          <div className="step-row">
            <div>
              <span className="step-num">01</span>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>
                Create your personal space
              </h3>
              <p className="secondary mt-sm" style={{ fontSize: 14.5 }}>
                Register securely and set your timezone, theme, and privacy
                defaults. Every user record is isolated with PostgreSQL Row Level
                Security.
              </p>
            </div>
            <div>
              <span className="step-num">02</span>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>
                Choose your alert channels
              </h3>
              <p className="secondary mt-sm" style={{ fontSize: 14.5 }}>
                Turn on in-app, browser push, or email alerts only for the
                categories you care about—with optional quiet hours so rest is
                respected.
              </p>
            </div>
            <div>
              <span className="step-num">03</span>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>
                Save, remind &amp; act on time
              </h3>
              <p className="secondary mt-sm" style={{ fontSize: 14.5 }}>
                Bookmark practical services from Discover, schedule upcoming
                reminders, and keep your household or personal routines calm and
                predictable.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Community & Featured Guides Split */}
      <section className="section">
        <div className="container split-feature">
          <div className="feature-photo">
            <Image
              src="/images/community-hub.jpg"
              alt="Sunlit modern community reading room with natural oak tables and calm teal seating"
              width={960}
              height={720}
            />
          </div>

          <div className="stack-md">
            <div>
              <span className="eyebrow">Benefits &amp; Community</span>
              <h2 style={{ fontSize: "clamp(1.5rem, 2.5vw, 2rem)", fontWeight: 800 }}>
                Designed for clarity, trust, and accessibility
              </h2>
              <p className="secondary mt-sm">
                Instead of juggling scattered notes, noisy social feeds, and missed
                renewal letters, MANAK INSPIRE keeps verified information and
                actionable reminders under one calm roof.
              </p>
            </div>

            <div className="stack-sm">
              {featuredItems.map((item) => (
                <Link
                  key={item.id}
                  href={`/discover?q=${encodeURIComponent(item.title)}`}
                  className="card card-interactive"
                  style={{ padding: "14px 16px" }}
                >
                  <div className="row-between">
                    <strong style={{ fontSize: 14.5 }}>{item.title}</strong>
                    <StatusBadge variant="accent">
                      {item.category?.name || "Guide"}
                    </StatusBadge>
                  </div>
                  <p className="muted mt-sm" style={{ fontSize: 13 }}>
                    {item.summary}
                  </p>
                </Link>
              ))}
            </div>

            <div className="row-gap">
              <Link href="/discover" className="btn btn-primary">
                Browse full directory
              </Link>
              <Link href="/community" className="btn btn-secondary">
                Share a resource
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Support CTA */}
      <section className="section-tight">
        <div className="container">
          <div
            className="card"
            style={{
              padding: "32px 28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 24,
              flexWrap: "wrap",
            }}
          >
            <div>
              <span className="eyebrow" style={{ marginBottom: 6 }}>
                Support &amp; Feedback
              </span>
              <h2 style={{ fontSize: 22, fontWeight: 700 }}>
                Need help setting up alerts or reporting an issue?
              </h2>
              <p className="secondary mt-sm" style={{ fontSize: 14.5 }}>
                Visit our Help Centre for FAQs, direct support requests, or reach
                us at <span className="mono">support@manakinspire.org</span>.
              </p>
            </div>
            <div className="row-gap">
              <Link href="/help" className="btn btn-secondary">
                <MessageSquare size={16} aria-hidden="true" />
                Visit Help Centre
              </Link>
              <Link href="/help#contact" className="btn btn-primary">
                Contact support
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
