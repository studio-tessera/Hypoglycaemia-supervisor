"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, Menu, Moon, Shield, Sun, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useTheme } from "@/components/ThemeProvider";
import { getInitials } from "@/lib/format";

const NAV_ITEMS = [
  { href: "/#problem", label: "Problem" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#components", label: "Components" },
  { href: "/#innovation", label: "Innovation" },
  { href: "/#first-aid", label: "First aid" },
  { href: "/#about", label: "About" },
];

export function SiteHeader() {
  const { user, profile, adminRole, unreadCount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);

  const initials = getInitials(
    profile?.full_name || profile?.display_name,
    user?.email
  );

  return (
    <header className="hs-header">
      <div className="hs-container hs-header-inner">
        <Link href="/" className="hs-brand" onClick={() => setOpen(false)}>
          <span className="hs-brand-mark" aria-hidden="true">
            <Shield size={18} strokeWidth={2.4} />
          </span>
          <span>HypoShield</span>
        </Link>

        <nav className="hs-nav" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hs-header-cta">
          <button
            type="button"
            className="hs-icon-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? (
              <Moon size={17} aria-hidden="true" />
            ) : (
              <Sun size={17} aria-hidden="true" />
            )}
          </button>

          {user ? (
            <>
              <Link
                href="/notifications"
                className="hs-icon-btn"
                aria-label={`Notifications (${unreadCount} unread)`}
                title="Notifications"
              >
                <Bell size={17} aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="hs-badge-count" aria-hidden="true">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>
              <Link
                href="/dashboard"
                className="hs-btn hs-btn-secondary hs-btn-sm hs-desktop-only"
              >
                Dashboard
              </Link>
              {adminRole && (
                <Link
                  href="/admin"
                  className="hs-btn hs-btn-secondary hs-btn-sm hs-desktop-only"
                >
                  Admin
                </Link>
              )}
              <Link
                href="/profile"
                className="hs-avatar-chip hs-desktop-only"
                aria-label="Profile and settings"
                title={profile?.full_name || user.email || "Profile"}
              >
                <span className="hs-avatar-circle" aria-hidden="true">
                  {initials}
                </span>
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="hs-auth-link hs-desktop-only"
              >
                Sign in
              </Link>
              <Link
                href="/auth/register"
                className="hs-btn hs-btn-secondary hs-btn-sm hs-desktop-only"
              >
                Sign up
              </Link>
              <Link
                href="/#demo"
                className="hs-btn hs-btn-primary hs-btn-sm hs-desktop-only"
              >
                Try the demo
              </Link>
            </>
          )}

          <button
            type="button"
            className="hs-menu-btn"
            aria-expanded={open}
            aria-controls="hs-mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? (
              <X size={19} aria-hidden="true" />
            ) : (
              <Menu size={19} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div id="hs-mobile-menu" className={`hs-mobile-nav ${open ? "open" : ""}`}>
        <nav className="hs-mobile-links" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}

          <div className="hs-mobile-divider" />

          {user ? (
            <>
              <Link href="/dashboard" onClick={() => setOpen(false)}>
                Dashboard
              </Link>
              <Link href="/notifications" onClick={() => setOpen(false)}>
                Notifications {unreadCount > 0 ? `(${unreadCount})` : ""}
              </Link>
              <Link href="/profile" onClick={() => setOpen(false)}>
                Profile &amp; Settings
              </Link>
              {adminRole && (
                <Link href="/admin" onClick={() => setOpen(false)}>
                  Admin Dashboard
                </Link>
              )}
            </>
          ) : (
            <div className="hs-mobile-auth">
              <Link
                href="/auth/login"
                className="hs-btn hs-btn-secondary"
                onClick={() => setOpen(false)}
              >
                Sign in
              </Link>
              <Link
                href="/auth/register"
                className="hs-btn hs-btn-secondary"
                onClick={() => setOpen(false)}
              >
                Create account
              </Link>
            </div>
          )}

          <Link
            href="/#demo"
            className="hs-btn hs-btn-primary"
            style={{ marginTop: 8 }}
            onClick={() => setOpen(false)}
          >
            Try the demo
          </Link>
        </nav>
      </div>
    </header>
  );
}
