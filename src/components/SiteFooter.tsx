import Link from "next/link";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand-link">
              <span className="brand-mark" aria-hidden="true">
                MI
              </span>
              <span>MANAK INSPIRE</span>
            </Link>
            <p className="secondary mt-md" style={{ maxWidth: 320, fontSize: 14 }}>
              Simplifying everyday activities with clear information, intelligent
              permission-based alerts, dependable reminders, and accessible digital
              services.
            </p>
          </div>

          <div className="footer-col">
            <h4>Platform</h4>
            <ul className="footer-links">
              <li><Link href="/discover">Discover Directory</Link></li>
              <li><Link href="/community">Community Updates</Link></li>
              <li><Link href="/dashboard">User Dashboard</Link></li>
              <li><Link href="/notifications">Notification Centre</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Support</h4>
            <ul className="footer-links">
              <li><Link href="/help">Help Centre &amp; FAQs</Link></li>
              <li><Link href="/help#contact">Contact Support</Link></li>
              <li><Link href="/help#report">Report an Issue</Link></li>
              <li><Link href="/profile">Account &amp; Preferences</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Trust &amp; Legal</h4>
            <ul className="footer-links">
              <li><Link href="/privacy">Privacy &amp; Consent</Link></li>
              <li><Link href="/terms">Terms of Service</Link></li>
              <li><Link href="/admin">Admin Portal</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {year} MANAK INSPIRE. Built for everyday reliability.</span>
          <span>Support: support@manakinspire.org</span>
        </div>
      </div>
    </footer>
  );
}
