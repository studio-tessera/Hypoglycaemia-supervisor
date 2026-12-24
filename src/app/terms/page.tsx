export const metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return (
    <div className="section fade-in">
      <div className="container-narrow stack-lg">
        <div>
          <span className="eyebrow">Legal</span>
          <h1 className="page-title">Terms of Service</h1>
          <p className="page-lead">
            Clear guidelines for dependable, respectful use of MANAK INSPIRE.
          </p>
        </div>

        <article className="card stack-md">
          <section>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>1. Purpose of service</h2>
            <p className="secondary mt-sm">
              MANAK INSPIRE organizes everyday information, reminders, announcements,
              and optional notification delivery. Information in the Discover
              directory and Community hub is provided for general guidance and should
              be verified with official agencies when taking critical actions.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>2. Community conduct</h2>
            <p className="secondary mt-sm">
              Community submissions must be accurate, lawful, and free from spam or
              impersonation. All submissions undergo review prior to publication.
              Administrators may remove content or suspend accounts that violate
              these guidelines.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>3. Account security</h2>
            <p className="secondary mt-sm">
              You are responsible for keeping your password confidential and using a
              strong unique passphrase. Report suspicious activity immediately via
              the Help Centre.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>4. Availability</h2>
            <p className="secondary mt-sm">
              We aim for reliable notification delivery and transparent delivery logs,
              while external providers (such as browser push services or email relays)
              may occasionally experience delays outside our direct control.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
