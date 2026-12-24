export const metadata = {
  title: "Privacy & Consent",
};

export default function PrivacyPage() {
  return (
    <div className="section fade-in">
      <div className="container-narrow stack-lg">
        <div>
          <span className="eyebrow">Trust &amp; Privacy</span>
          <h1 className="page-title">Privacy &amp; Consent Policy</h1>
          <p className="page-lead">
            MANAK INSPIRE is built around transparent data ownership, explicit
            notification consent, and strict database isolation.
          </p>
        </div>

        <article className="card stack-md">
          <section>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>1. Data we store</h2>
            <p className="secondary mt-sm">
              When you register, we store your email address, profile preferences,
              reminders, saved directory bookmarks, notification preferences, push
              endpoint subscriptions (only if you opt in), and account activity logs.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>
              2. Permission-based notifications
            </h2>
            <p className="secondary mt-sm">
              Browser push and email notifications are only dispatched when your
              account explicitly enables the relevant channel and category inside the
              Notification Centre. You can pause or revoke access at any time, and
              quiet hours defer non-urgent alerts automatically.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>
              3. Access control &amp; isolation
            </h2>
            <p className="secondary mt-sm">
              Every PostgreSQL table uses Row Level Security (RLS) inside Supabase.
              Regular users can only access and update their own personal records.
              Privileged server credentials are never exposed in frontend code.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>
              4. Your controls &amp; data export
            </h2>
            <p className="secondary mt-sm">
              From your Profile page you may adjust profile visibility, analytics
              consent, and marketing consent, trigger a password reset, or download a
              JSON export of your personal account records at any time.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>5. Contact</h2>
            <p className="secondary mt-sm">
              For privacy inquiries or account deletion assistance, contact{" "}
              <span className="mono">support@manakinspire.org</span>.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
