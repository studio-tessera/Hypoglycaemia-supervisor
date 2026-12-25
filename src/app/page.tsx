import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowDown,
  HeartPulse,
  PhoneCall,
  Sparkles,
  Zap,
} from "lucide-react";
import { HeroSystemDiagram } from "@/components/HypoDiagrams";
import {
  ComponentsExplorer,
  HowItWorksFlow,
  InteractiveDemo,
} from "@/components/HypoInteractive";

export default function HomePage() {
  return (
    <div>
      {/* 1. Hero */}
      <section id="top" className="hs-hero">
        <div className="hs-container hs-hero-grid">
          <div>
            <p className="hs-tagline">Predict. Alert. Protect.</p>
            <h1 className="hs-hero-title">HypoShield</h1>
            <p className="hs-hero-subtitle">
              Smart Hypoglycaemia Prediction and Injury Protection System
            </p>
            <p className="hs-hero-oneline">
              A wearable concept that pairs CGM glucose readings with balance
              sensing, caregiver SMS alerts, and a hip-protecting airbag belt to
              help reduce injury risk from sudden low blood sugar.
            </p>
            <div className="hs-hero-actions">
              <a href="#demo" className="hs-btn hs-btn-primary">
                Try the demo
                <ArrowDown size={16} aria-hidden="true" />
              </a>
              <a href="#how-it-works" className="hs-btn hs-btn-secondary">
                How it works
              </a>
            </div>
            <p className="hs-hero-note">
              <strong>Concept prototype</strong> for MANAK-INSPIRE 2026–27 — not
              a tested or approved medical device. The wristband receives
              readings from a body-worn CGM sensor and does not measure glucose
              through the skin.
            </p>
          </div>

          <div className="hs-hero-diagram">
            <HeroSystemDiagram />
            <p className="hs-diagram-caption">
              Concept layout: waist airbag protects the hips. Head &amp; shoulder
              airbags are dashed to show a proposed future extension.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Problem */}
      <section id="problem" className="hs-section-alt">
        <div className="hs-container">
          <div className="hs-section-head">
            <span className="hs-kicker">The Problem</span>
            <h2 className="hs-h2">
              Why sudden low blood sugar can quickly become dangerous
            </h2>
            <p className="hs-lead">
              <strong>Hypoglycaemia</strong> happens when blood glucose drops too
              low—especially common for people using insulin or certain diabetes
              medicines. Without timely notice, dizziness or fainting can lead to
              a sudden fall.
            </p>
          </div>

          <div className="hs-threshold-row">
            <div className="hs-threshold normal">
              <div className="hs-threshold-label">Normal target zone</div>
              <div className="hs-threshold-val">70 mg/dL or above</div>
              <p>Typical everyday range during calm monitoring.</p>
            </div>
            <div className="hs-threshold warning">
              <div className="hs-threshold-label">Low / Early alert</div>
              <div className="hs-threshold-val">Below 70 mg/dL</div>
              <p>Time to follow the personal medical plan and act early.</p>
            </div>
            <div className="hs-threshold emergency">
              <div className="hs-threshold-label">Severe / Emergency</div>
              <div className="hs-threshold-val">Below 54 mg/dL</div>
              <p>High risk of confusion, fainting, or sudden falls.</p>
            </div>
          </div>

          <div className="hs-grid-2">
            <div className="hs-card">
              <div className="hs-icon-circle hs-icon-amber">
                <AlertCircle size={20} aria-hidden="true" />
              </div>
              <h3>Common warning signs</h3>
              <ul className="hs-sign-list">
                <li>
                  <Zap size={16} color="#b45309" aria-hidden="true" />
                  Shakiness or trembling
                </li>
                <li>
                  <Activity size={16} color="#b45309" aria-hidden="true" />
                  Cold sweat or pale skin
                </li>
                <li>
                  <HeartPulse size={16} color="#b45309" aria-hidden="true" />
                  Fast or pounding heartbeat
                </li>
                <li>
                  <AlertCircle size={16} color="#b45309" aria-hidden="true" />
                  Dizziness, weakness, or confusion
                </li>
              </ul>
            </div>

            <div className="hs-card">
              <div className="hs-icon-circle hs-icon-red">
                <Activity size={20} aria-hidden="true" />
              </div>
              <h3>Why a fall is dangerous</h3>
              <p>
                A severe drop can cause sudden loss of balance or consciousness
                before someone can sit down or ask for help. Falling hard on a
                floor, staircase, or street can cause <strong>hip fractures</strong>,
                head injuries, and dangerous delays in getting care—especially
                when someone is <strong>alone, asleep, elderly, a child</strong>,
                or unable to recognise warning signs in time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How it works */}
      <section id="how-it-works" className="hs-section">
        <div className="hs-container">
          <div className="hs-section-head">
            <span className="hs-kicker">How It Works</span>
            <h2 className="hs-h2">Five connected steps from sensing to safety</h2>
            <p className="hs-lead">
              Click any step below to see what happens and which part of the
              HypoShield concept handles it.
            </p>
          </div>
          <HowItWorksFlow />
        </div>
      </section>

      {/* 4. Components */}
      <section id="components" className="hs-section-alt">
        <div className="hs-container">
          <div className="hs-section-head">
            <span className="hs-kicker">Components</span>
            <h2 className="hs-h2">Inside the HypoShield concept</h2>
            <p className="hs-lead">
              Select each component to inspect its role and design note.
            </p>
          </div>
          <ComponentsExplorer />
        </div>
      </section>

      {/* 5. Demo (The Highlight) */}
      <section id="demo" className="hs-section">
        <div className="hs-container">
          <div className="hs-section-head">
            <span className="hs-kicker">Interactive Demo</span>
            <h2 className="hs-h2">Try the alert and protection simulator</h2>
            <p className="hs-lead">
              Move the sliders or tap a preset scenario to watch the wristband
              vibrate, preview a sample caregiver SMS with a dummy location, and
              see the waist airbag inflate when a fall is imminent.
            </p>
          </div>
          <InteractiveDemo />
        </div>
      </section>

      {/* 6. Innovation */}
      <section id="innovation" className="hs-section-alt">
        <div className="hs-container">
          <div className="hs-section-head">
            <span className="hs-kicker">Innovation</span>
            <h2 className="hs-h2">How HypoShield differs from a standard CGM</h2>
            <p className="hs-lead">
              Some modern CGMs already send low-glucose alerts to caregivers on a
              phone. The main new idea in HypoShield is adding{" "}
              <strong>balance sensing and automatic physical fall protection</strong>.
            </p>
          </div>

          <div className="hs-table-wrap">
            <table className="hs-compare-table">
              <thead>
                <tr>
                  <th style={{ width: "26%" }}>Feature</th>
                  <th style={{ width: "37%" }}>Standard CGM System</th>
                  <th className="col-hs" style={{ width: "37%" }}>
                    HypoShield (Concept)
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>Glucose readings</strong>
                  </td>
                  <td>Measured continuously by a body-worn sensor.</td>
                  <td className="col-hs">
                    Receives readings wirelessly from a body-worn CGM sensor.
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Caregiver alerts</strong>
                  </td>
                  <td>
                    Some CGM apps already share readings and send low-glucose
                    alerts over the internet.
                  </td>
                  <td className="col-hs">
                    Pairs alerts with a dedicated GSM &amp; GPS SMS link so
                    alerts do not rely only on a phone app.
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Supporting body cues</strong>
                  </td>
                  <td>Usually focused on glucose trend alone.</td>
                  <td className="col-hs">
                    Checks heart rate and sweat level alongside glucose trend.
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Balance sensing</strong>
                  </td>
                  <td>Not included.</td>
                  <td className="col-hs">
                    <strong>Smart insole</strong> monitors gait stability and
                    sudden loss of balance.
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Fall injury protection</strong>
                  </td>
                  <td>Alerts only—no physical cushioning.</td>
                  <td className="col-hs">
                    <strong>Waist airbag belt</strong> designed to cushion the
                    hips when a fall is imminent.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="hs-grid-2" style={{ marginTop: 22 }}>
            <div className="hs-card">
              <h3>Modular everyday mode</h3>
              <p>
                Users do not need to wear every piece continuously. During calm
                daily routines, the body-worn CGM sensor and wristband handle
                continuous monitoring and early alerts.
              </p>
            </div>
            <div className="hs-card">
              <h3>Higher-risk protection mode</h3>
              <p>
                Add the smart insole and waist airbag belt during exercise, when
                alone, on uneven surfaces or stairs, or if there is a history of
                hypoglycaemia-related dizziness.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. First Aid */}
      <section id="first-aid" className="hs-section">
        <div className="hs-container">
          <div className="hs-section-head">
            <span className="hs-kicker">First Aid</span>
            <h2 className="hs-h2">What to do if someone has low blood sugar</h2>
            <p className="hs-lead">
              Always follow the person&apos;s own medical plan first. Here is
              general guidance for families and bystanders.
            </p>
          </div>

          <div className="hs-grid-2">
            <article className="hs-aid-card awake">
              <span className="hs-aid-badge awake">
                Awake and can swallow
              </span>
              <h3 style={{ fontSize: 21, fontWeight: 800 }}>
                Follow their medical plan
              </h3>
              <ol className="hs-aid-steps">
                <li>
                  For adults, treatment is usually{" "}
                  <strong>15 g of fast-acting sugar</strong> (for example,
                  glucose tablets, half a glass of fruit juice, or regular
                  non-diet soft drink). Children may need a smaller dose set by
                  their doctor.
                </li>
                <li>
                  Sit or lie safely and wait <strong>15 minutes</strong>.
                </li>
                <li>
                  <strong>Recheck blood glucose</strong> after 15 minutes. If it
                  is still low, <strong>repeat the fast-acting sugar</strong>.
                </li>
                <li>
                  Once readings recover, follow their plan regarding a snack or
                  meal.
                </li>
              </ol>
            </article>

            <article className="hs-aid-card emergency">
              <span className="hs-aid-badge emergency">
                Unconscious or cannot swallow
              </span>
              <h3 style={{ fontSize: 21, fontWeight: 800, color: "var(--red)" }}>
                Call 112 immediately
              </h3>
              <ol className="hs-aid-steps">
                <li>
                  <strong>Give nothing by mouth</strong> (no food, drink, or
                  sugar paste) because of the risk of choking.
                </li>
                <li>
                  <strong style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "var(--red)" }}>
                    <PhoneCall size={15} aria-hidden="true" />
                    Call 112
                  </strong>{" "}
                  (emergency services) right away and share the exact location.
                </li>
                <li>
                  <strong>Use glucagon</strong> if it is available and someone
                  present knows how to give it safely.
                </li>
                <li>
                  Gently keep the person in a safe side position and stay with
                  them until emergency help arrives.
                </li>
              </ol>
            </article>
          </div>
        </div>
      </section>

      {/* 8. Limitations & Future Scope */}
      <section id="limitations" className="hs-section-alt">
        <div className="hs-container">
          <div className="hs-section-head">
            <span className="hs-kicker">Honest Engineering</span>
            <h2 className="hs-h2">Limitations and future scope</h2>
            <p className="hs-lead">
              Every early-stage prototype has real-world limits that must be
              solved before clinical or everyday use.
            </p>
          </div>

          <div className="hs-grid-2">
            <div className="hs-card">
              <h3>Current limitations</h3>
              <ul className="hs-clean-list">
                <li>
                  <strong>Concept stage only:</strong> Not clinically tested,
                  certified, or approved as a medical device.
                </li>
                <li>
                  <strong>CGM reading delay:</strong> Body-worn CGMs measure
                  interstitial fluid, which can lag slightly behind finger-prick
                  blood readings.
                </li>
                <li>
                  <strong>False-alarm risk:</strong> Running, stairs, or bumped
                  insoles could mimic imbalance without careful tuning.
                </li>
                <li>
                  <strong>Airbag weight &amp; refill:</strong> Waist airbag
                  hardware adds bulk and requires a replaceable inflation
                  cartridge after deployment.
                </li>
                <li>
                  <strong>Signal &amp; battery limits:</strong> GSM and GPS
                  depend on network coverage, indoor reception, and regular
                  charging.
                </li>
              </ul>
            </div>

            <div className="hs-card">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  color: "var(--teal)",
                }}
              >
                <Sparkles size={18} aria-hidden="true" />
                <h3 style={{ color: "var(--navy)" }}>Future scope</h3>
              </div>
              <ul className="hs-clean-list">
                <li>
                  <strong>Proposed head &amp; shoulder airbags:</strong> Extend
                  protection beyond the hips if safe, compact wearability can be
                  engineered.
                </li>
                <li>
                  <strong>Validated detection models:</strong> Test algorithms
                  with doctors using ethically approved patient data to reduce
                  false triggers.
                </li>
                <li>
                  <strong>Lighter, water-resistant hardware:</strong> Miniaturise
                  the belt and insole electronics for comfortable daily wear.
                </li>
                <li>
                  <strong>Multilingual voice cues:</strong> Calm spoken
                  instructions in regional languages to guide bystanders.
                </li>
                <li>
                  <strong>Standard CGM integration:</strong> Explore safe,
                  permission-based data links with existing diabetes platforms.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 9. About */}
      <section id="about" className="hs-section">
        <div className="hs-container">
          <div className="hs-about-card">
            <div>
              <span className="hs-kicker">About This Project</span>
              <h2 className="hs-h2">HypoShield</h2>
              <p className="hs-lead">
                Created to help judges, teachers, and families quickly understand
                how glucose monitoring, balance sensing, caregiver alerts, and
                protective design can work together as one calm everyday safety
                concept.
              </p>
              <div style={{ marginTop: 22 }}>
                <Link href="#demo" className="hs-btn hs-btn-primary">
                  Open interactive demo
                </Link>
              </div>
            </div>

            <div className="hs-about-meta">
              <div>
                <div className="hs-meta-label">Submitted by</div>
                <div className="hs-meta-value">Tamanna Prakash · Class X</div>
              </div>
              <div>
                <div className="hs-meta-label">School</div>
                <div className="hs-meta-value">The S.D Public School</div>
              </div>
              <div>
                <div className="hs-meta-label">Programme &amp; Session</div>
                <div className="hs-meta-value">MANAK-INSPIRE Award · 2026–27</div>
              </div>
              <div>
                <div className="hs-meta-label">Category</div>
                <div className="hs-meta-value" style={{ color: "var(--teal)" }}>
                  Assistive Healthcare Technology
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
