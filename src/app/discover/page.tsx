"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  Compass,
  ExternalLink,
  Flag,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  EDITORIAL_CATEGORIES,
  EDITORIAL_DIRECTORY_ITEMS,
} from "@/lib/data/editorial";
import type { Category, DirectoryItem } from "@/types/database";
import { EmptyState, LoadingRows } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { ReportModal } from "@/components/ReportModal";
import { isSafeHttpUrl } from "@/lib/format";

type SortOption = "featured" | "newest" | "popular" | "title";

function DiscoverInner() {
  const searchParams = useSearchParams();
  const { user, supabaseConfigured } = useAuth();

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [savedOnly, setSavedOnly] = useState(false);

  const [categories, setCategories] = useState<Category[]>(
    supabaseConfigured ? [] : EDITORIAL_CATEGORIES
  );
  const [items, setItems] = useState<DirectoryItem[]>(
    supabaseConfigured ? [] : EDITORIAL_DIRECTORY_ITEMS
  );
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(supabaseConfigured);
  const [error, setError] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [reportTarget, setReportTarget] = useState<DirectoryItem | null>(null);

  const loadDirectory = useCallback(async () => {
    if (!supabaseConfigured) {
      setCategories(EDITORIAL_CATEGORIES);
      setItems(EDITORIAL_DIRECTORY_ITEMS);
      setLoading(false);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setLoading(true);
    setError(null);

    const [{ data: catData, error: catError }, { data: itemData, error: itemError }] =
      await Promise.all([
        supabase
          .from("categories")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
        supabase
          .from("directory_items")
          .select("*, category:categories(id, slug, name, icon)")
          .eq("status", "published")
          .order("is_featured", { ascending: false })
          .order("published_at", { ascending: false }),
      ]);

    if (catError || itemError) {
      setError(itemError?.message || catError?.message || "Failed to load directory.");
    } else {
      setCategories((catData as Category[]) || []);
      setItems((itemData as DirectoryItem[]) || []);
    }

    if (user) {
      const { data: savedRows } = await supabase
        .from("saved_items")
        .select("item_id")
        .eq("user_id", user.id)
        .eq("item_type", "directory_item");
      setSavedIds(new Set((savedRows || []).map((r) => r.item_id as string)));
    } else {
      setSavedIds(new Set());
    }

    setLoading(false);
  }, [supabaseConfigured, user]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void loadDirectory();
    });
    return () => {
      active = false;
    };
  }, [loadDirectory]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = items.filter((item) => {
      if (selectedCategory !== "all" && item.category?.slug !== selectedCategory) {
        return false;
      }
      if (savedOnly && !savedIds.has(item.id)) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        item.title,
        item.summary,
        item.content,
        item.provider_name,
        item.region,
        ...(item.tags || []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    list = [...list].sort((a, b) => {
      switch (sortBy) {
        case "popular":
          return b.save_count - a.save_count;
        case "newest":
          return new Date(b.published_at).getTime() - new Date(a.published_at).getTime();
        case "title":
          return a.title.localeCompare(b.title);
        default:
          return Number(b.is_featured) - Number(a.is_featured) || b.save_count - a.save_count;
      }
    });

    return list;
  }, [items, query, selectedCategory, sortBy, savedOnly, savedIds]);

  async function toggleSave(item: DirectoryItem) {
    setActionMsg(null);
    setError(null);

    if (!supabaseConfigured) {
      setActionMsg(
        "Connect Supabase in .env.local and sign in to save bookmarks to your account."
      );
      return;
    }

    if (!user) {
      setActionMsg("Sign in to save items to your personal library.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setSavingId(item.id);
    const isSaved = savedIds.has(item.id);

    if (isSaved) {
      const { error: delError } = await supabase
        .from("saved_items")
        .delete()
        .eq("user_id", user.id)
        .eq("item_type", "directory_item")
        .eq("item_id", item.id);

      if (delError) {
        setError(delError.message);
      } else {
        const next = new Set(savedIds);
        next.delete(item.id);
        setSavedIds(next);
        setItems((prev) =>
          prev.map((row) =>
            row.id === item.id
              ? { ...row, save_count: Math.max(0, row.save_count - 1) }
              : row
          )
        );
      }
    } else {
      const { error: insError } = await supabase.from("saved_items").insert({
        user_id: user.id,
        item_type: "directory_item",
        item_id: item.id,
        title: item.title,
        summary: item.summary,
        url: item.external_url || `/discover?q=${encodeURIComponent(item.title)}`,
        category_name: item.category?.name || null,
      });

      if (insError) {
        setError(insError.message);
      } else {
        const next = new Set(savedIds);
        next.add(item.id);
        setSavedIds(next);
        setItems((prev) =>
          prev.map((row) =>
            row.id === item.id ? { ...row, save_count: row.save_count + 1 } : row
          )
        );
        await supabase.from("user_activity").insert({
          user_id: user.id,
          action: "item.saved",
          entity_type: "directory_item",
          entity_id: item.id,
          description: `Saved "${item.title}"`,
        });
      }
    }

    setSavingId(null);
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="container">
          <div className="page-header-row">
            <div>
              <span className="eyebrow">Discover Directory</span>
              <h1 className="page-title">Useful services &amp; everyday guides</h1>
              <p className="page-lead">
                Search curated checklists, civic resources, safety advisories, and
                practical references. Bookmark entries to keep them handy on your
                dashboard.
              </p>
            </div>
            {user && (
              <button
                type="button"
                className={`btn ${savedOnly ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setSavedOnly((prev) => !prev)}
                aria-pressed={savedOnly}
              >
                <BookmarkCheck size={16} aria-hidden="true" />
                Saved ({savedIds.size})
              </button>
            )}
          </div>
        </div>
      </div>

      <section className="section-tight">
        <div className="container">
          <div className="toolbar">
            <div className="search-wrap">
              <Search size={17} aria-hidden="true" />
              <label htmlFor="discover-search" className="sr-only">
                Search directory
              </label>
              <input
                id="discover-search"
                type="search"
                className="input"
                placeholder="Search by keyword, topic, tag, or provider..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="row-gap">
              <SlidersHorizontal size={16} className="muted" aria-hidden="true" />
              <label htmlFor="discover-sort" className="sr-only">
                Sort results
              </label>
              <select
                id="discover-sort"
                className="select"
                style={{ width: 170 }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
              >
                <option value="featured">Featured first</option>
                <option value="popular">Most saved</option>
                <option value="newest">Newest</option>
                <option value="title">Alphabetical (A–Z)</option>
              </select>
            </div>
          </div>

          <div className="chip-row mb-md" role="tablist" aria-label="Categories">
            <button
              type="button"
              className={`chip ${selectedCategory === "all" ? "active" : ""}`}
              onClick={() => setSelectedCategory("all")}
            >
              All categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`chip ${selectedCategory === cat.slug ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat.slug)}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {error && (
            <div className="alert alert-error mb-md" role="alert">
              <AlertCircle size={17} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {actionMsg && (
            <div className="alert alert-info mb-md" role="status">
              <AlertCircle size={17} aria-hidden="true" />
              <span>
                {actionMsg}{" "}
                {!user && supabaseConfigured && (
                  <Link href="/auth/login?next=/discover" style={{ textDecoration: "underline", fontWeight: 600 }}>
                    Sign in
                  </Link>
                )}
              </span>
            </div>
          )}

          {loading ? (
            <LoadingRows count={4} />
          ) : filteredItems.length === 0 ? (
            <EmptyState
              icon={<Compass size={22} />}
              title="No matching resources found"
              description={
                savedOnly
                  ? "You have not bookmarked any resources matching these filters yet."
                  : "Try clearing a filter or searching with broader keywords."
              }
              action={
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setQuery("");
                    setSelectedCategory("all");
                    setSavedOnly(false);
                  }}
                >
                  Reset filters
                </button>
              }
            />
          ) : (
            <div className="grid-2">
              {filteredItems.map((item) => {
                const isSaved = savedIds.has(item.id);
                return (
                  <article key={item.id} className="card card-interactive stack-sm">
                    <div className="row-between">
                      <div className="row-gap">
                        <StatusBadge variant="accent">
                          {item.category?.name || "Resource"}
                        </StatusBadge>
                        {item.is_featured && (
                          <StatusBadge variant="neutral">Featured</StatusBadge>
                        )}
                      </div>
                      <button
                        type="button"
                        className={`btn btn-sm ${isSaved ? "btn-primary" : "btn-secondary"}`}
                        disabled={savingId === item.id}
                        onClick={() => void toggleSave(item)}
                        aria-pressed={isSaved}
                      >
                        {isSaved ? (
                          <BookmarkCheck size={14} aria-hidden="true" />
                        ) : (
                          <Bookmark size={14} aria-hidden="true" />
                        )}
                        {isSaved ? "Saved" : "Save"}
                      </button>
                    </div>

                    <h2 style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>
                      {item.title}
                    </h2>
                    <p className="secondary" style={{ fontSize: 14 }}>
                      {item.summary}
                    </p>
                    {item.content && (
                      <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.55 }}>
                        {item.content}
                      </p>
                    )}

                    <div className="tag-list mt-sm">
                      {(item.tags || []).map((tag) => (
                        <span key={tag} className="tag">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div
                      className="row-between mt-sm"
                      style={{ paddingTop: 12, borderTop: "1px solid var(--border)" }}
                    >
                      <span className="muted" style={{ fontSize: 12.5 }}>
                        {item.provider_name} &middot; {item.region} &middot;{" "}
                        {item.save_count} saves
                      </span>
                      <div className="row-gap">
                        {item.external_url && isSafeHttpUrl(item.external_url) && (
                          <a
                            href={item.external_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-ghost btn-sm"
                          >
                            Open
                            <ExternalLink size={13} aria-hidden="true" />
                          </a>
                        )}
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => setReportTarget(item)}
                          aria-label={`Report ${item.title}`}
                        >
                          <Flag size={13} aria-hidden="true" />
                          Report
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <ReportModal
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        targetType="directory_item"
        targetId={reportTarget?.id}
        targetLabel={reportTarget?.title}
      />
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense
      fallback={
        <div className="container section-tight">
          <LoadingRows count={4} />
        </div>
      }
    >
      <DiscoverInner />
    </Suspense>
  );
}
