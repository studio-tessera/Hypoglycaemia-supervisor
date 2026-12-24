"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, Moon, Shield, Sun, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useTheme } from "@/components/ThemeProvider";
import { getInitials } from "@/lib/format";

const PUBLIC_NAV = [
  { href: "/discover", label: "Discover" },
  { href: "/community", label: "Community" },
  { href: "/help", label: "Help" },
];

const USER_NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/discover", label: "Discover" },
  { href: "/community", label: "Community" },
  { href: "/help", label: "Help" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user, profile, adminRole, unreadCount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = user ? USER_NAV : PUBLIC_NAV;
  const initials = getInitials(profile?.full_name || profile?.display_name, user?.email);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand-link" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark" aria-hidden="true">
            MI
          </span>
          <span>MANAK INSPIRE</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link ${isActive(item.href) ? "active" : ""}`}
            >
              {item.label}
            </Link>
          ))}
          {adminRole && (
            <Link
              href="/admin"
              className={`nav-link ${isActive("/admin") ? "active" : ""}`}
              style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
            >
              <Shield size={14} aria-hidden="true" />
              Admin
            </Link>
          )}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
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
                className="icon-btn"
                aria-label={`Notification Centre (${unreadCount} unread)`}
                title="Notification Centre"
              >
                <Bell size={17} aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="notif-count-badge" aria-hidden="true">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>
              <Link href="/profile" className="avatar-chip desktop-only">
                <span className="avatar-circle" aria-hidden="true">
                  {initials}
                </span>
                <span>{profile?.display_name || profile?.full_name || "Account"}</span>
              </Link>
            </>
          ) : (
            <div className="row-gap desktop-only">
              <Link href="/auth/login" className="btn btn-ghost btn-sm">
                Sign in
              </Link>
              <Link href="/auth/register" className="btn btn-primary btn-sm">
                Get started
              </Link>
            </div>
          )}

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {menuOpen ? (
              <X size={18} aria-hidden="true" />
            ) : (
              <Menu size={18} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div
        id="mobile-navigation"
        className={`mobile-drawer ${menuOpen ? "open" : ""}`}
      >
        <nav className="mobile-nav-list" aria-label="Mobile navigation">
          <Link
            href="/"
            className={`nav-link ${pathname === "/" ? "active" : ""}`}
            onClick={() => setMenuOpen(false)}
          >
            Home
          </Link>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link ${isActive(item.href) ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          {user && (
            <>
              <Link
                href="/notifications"
                className={`nav-link ${isActive("/notifications") ? "active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                Notifications {unreadCount > 0 ? `(${unreadCount})` : ""}
              </Link>
              <Link
                href="/profile"
                className={`nav-link ${isActive("/profile") ? "active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                Profile &amp; Settings
              </Link>
            </>
          )}
          {adminRole && (
            <Link
              href="/admin"
              className={`nav-link ${isActive("/admin") ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              Admin Dashboard
            </Link>
          )}
          {!user && (
            <div className="row-gap mt-md">
              <Link
                href="/auth/login"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setMenuOpen(false)}
              >
                Sign in
              </Link>
              <Link
                href="/auth/register"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => setMenuOpen(false)}
              >
                Get started
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
