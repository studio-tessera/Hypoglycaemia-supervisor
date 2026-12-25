"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Shield, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "/#problem", label: "Problem" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#components", label: "Components" },
  { href: "/#innovation", label: "Innovation" },
  { href: "/#first-aid", label: "First aid" },
  { href: "/#about", label: "About" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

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
          <Link href="/#demo" className="hs-btn hs-btn-primary hs-btn-sm">
            Try the demo
          </Link>
          <button
            type="button"
            className="hs-menu-btn"
            aria-expanded={open}
            aria-controls="hs-mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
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
