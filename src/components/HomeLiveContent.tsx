"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  EDITORIAL_ANNOUNCEMENTS,
  EDITORIAL_DIRECTORY_ITEMS,
} from "@/lib/data/editorial";
import type { Announcement, DirectoryItem } from "@/types/database";
import { StatusBadge, severityVariant } from "@/components/StatusBadge";
import { formatDate } from "@/lib/format";

export function HomeAnnouncements() {
  const { supabaseConfigured } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>(
    EDITORIAL_ANNOUNCEMENTS
  );
  const [usingLiveData, setUsingLiveData] = useState(false);

  useEffect(() => {
    if (!supabaseConfigured) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let active = true;
    supabase
      .from("announcements")
      .select("*, category:categories(id, slug, name)")
      .eq("status", "published")
      .order("is_pinned", { ascending: false })
      .order("published_at", { ascending: false })
      .limit(3)
      .then(({ data }) => {
        if (!active || !data) return;
        setAnnouncements(data as Announcement[]);
        setUsingLiveData(true);
      });

    return () => {
      active = false;
    };
  }, [supabaseConfigured]);

  return (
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
  );
}

export function HomeFeaturedGuides() {
  const { supabaseConfigured } = useAuth();
  const [featuredItems, setFeaturedItems] = useState<DirectoryItem[]>(
    EDITORIAL_DIRECTORY_ITEMS.slice(0, 3)
  );

  useEffect(() => {
    if (!supabaseConfigured) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let active = true;
    supabase
      .from("directory_items")
      .select("*, category:categories(id, slug, name, icon)")
      .eq("status", "published")
      .eq("is_featured", true)
      .order("save_count", { ascending: false })
      .limit(3)
      .then(({ data }) => {
        if (!active || !data || data.length === 0) return;
        setFeaturedItems(data as DirectoryItem[]);
      });

    return () => {
      active = false;
    };
  }, [supabaseConfigured]);

  return (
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
  );
}
