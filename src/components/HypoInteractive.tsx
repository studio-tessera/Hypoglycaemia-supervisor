"use client";

import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bell,
  Cpu,
  Footprints,
  MessageSquare,
  Radio,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Watch,
} from "lucide-react";
import {
  ComponentDiagram,
  DemoAirbagVisual,
  DemoWristbandVisual,
  type ComponentId,
} from "@/components/HypoDiagrams";

/* ---------------------------------------------------------------------------
   3. How It Works — Interactive 5-Step Flow
   --------------------------------------------------------------------------- */
const FLOW_STEPS = [
  {
    num: "01",
    title: "Monitor",
    hardware: "Body CGM sensor + Wristband + Smart insole",
    description:
      "A body-worn CGM sensor sends continuous glucose readings wirelessly to the wristband. At the same time, the smart insole tracks foot pressure and tilt for early signs of unsteadiness.",
  },
  {
    num: "02",
    title: "Analyse",
    hardware: "Microcontroller",
    description:
      "The microcontroller checks glucose trends alongside supporting signals—heart rate, sweat level, and balance stability—to distinguish a mild dip from a sudden fall risk.",
  },
  {
    num: "03",
    title: "Alert",
    hardware: "Wristband haptic motor + OLED screen",
    description:
      "When glucose drops below 70 mg/dL, the wristband gives a clear vibration alert and shows the current reading so the person can check their plan and take fast-acting sugar early.",
  },
  {
    num: "04",
    title: "Contact caregiver",
    hardware: "GSM & GPS module",
    description:
      "If readings reach emergency levels (below 54 mg/dL) or balance is suddenly lost, the GSM module sends an SMS with approximate GPS coordinates to a trusted caregiver.",
  },
  {
    num: "05",
    title: "Protect",
    hardware: "Waist airbag belt",
    description:
      "When a fall is detected as imminent, the concept waist airbag belt rapidly inflates side cushions to help absorb impact around the hips and lower the risk of fracture.",
  },
];

export function HowItWorksFlow() {
  const [active, setActive] = useState(0);
  const current = FLOW_STEPS[active];

  return (
    <div>
      <div className="hs-flow-steps" role="tablist" aria-label="How HypoShield works">
        {FLOW_STEPS.map((step, idx) => (
          <button
            key={step.num}
            type="button"
            role="tab"
            aria-selected={active === idx}
            className={`hs-flow-btn ${active === idx ? "active" : ""}`}
            onClick={() => setActive(idx)}
          >
            <span className="hs-flow-num">{step.num}</span>
            <span className="hs-flow-title">{step.title}</span>
          </button>
        ))}
      </div>

      <div className="hs-flow-detail" role="tabpanel">
        <div style={{ flex: 1, minWidth: 260 }}>
          <span className="hs-kicker" style={{ marginBottom: 4 }}>
            Step {current.num} · {current.hardware}
          </span>
          <h3 style={{ fontSize: 22, fontWeight: 800 }}>{current.title}</h3>
          <p
            style={{
              marginTop: 8,
              color: "var(--ink-secondary)",
              fontSize: 15.5,
              maxWidth: 680,
            }}
          >
            {current.description}
          </p>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            className="hs-btn hs-btn-secondary hs-btn-sm"
            onClick={() => setActive((i) => (i === 0 ? FLOW_STEPS.length - 1 : i - 1))}
            aria-label="Previous step"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Previous
          </button>
          <button
            type="button"
            className="hs-btn hs-btn-primary hs-btn-sm"
            onClick={() => setActive((i) => (i + 1) % FLOW_STEPS.length)}
            aria-label="Next step"
          >
            Next
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   4. Components — Interactive Selector
   --------------------------------------------------------------------------- */
interface ComponentInfo {
  id: ComponentId;
  name: string;
  role: string;
  detail: string;
  note: string;
}

const COMPONENTS: ComponentInfo[] = [
  {
    id: "wristband",
    name: "Wristband",
    role: "Display & Vibration Alert",
    detail:
      "Shows the person's current glucose reading, status level (Normal, Early alert, Emergency), heart rate, and triggers gentle or urgent vibration alerts so the wearer notices drops even in noisy rooms.",
    note: "Important accuracy note: the wristband receives glucose readings wirelessly from a CGM sensor worn on the body. It does not measure glucose through the skin.",
  },
  {
    id: "insole",
    name: "Smart insole",
    role: "Balance & Fall-Risk Sensing",
    detail:
      "Pressure and motion (tilt/acceleration) sensors placed inside the shoe monitor gait rhythm, sudden swaying, and loss of balance that can happen when blood sugar drops sharply.",
    note: "Adding balance sensing helps identify physical instability earlier, complementing glucose readings rather than replacing them.",
  },
  {
    id: "mcu",
    name: "Microcontroller",
    role: "On-Body Decision Unit",
    detail:
      "A compact low-power controller collects signals from the CGM receiver link, smart insole, heart-rate sensor, and sweat sensor. It applies threshold rules to decide whether to stay Normal, trigger Early alert, or activate Emergency response.",
    note: "In this concept stage, simple transparent rules are shown. Any future predictive model would require clinician-verified datasets and safety testing.",
  },
  {
    id: "gsm",
    name: "GSM & GPS",
    role: "Caregiver Alerts & Location",
    detail:
      "When an emergency condition occurs (severe low glucose or a fall), the GSM module sends an SMS alert to a saved caregiver phone number together with the user's GPS location so help arrives faster.",
    note: "Depends on cellular coverage and clear GPS reception; indoors, location accuracy can be reduced.",
  },
  {
    id: "airbag",
    name: "Airbag belt",
    role: "Hip Impact Protection",
    detail:
      "A lightweight waist belt holding folded side cushions that rapidly inflate during an imminent fall to cushion the hips—one of the most common sites of serious fall fractures.",
    note: "The current waist airbag protects the hips only. Head and shoulder airbags are shown in our diagrams as a proposed future extension.",
  },
];

function componentIcon(id: ComponentId) {
  switch (id) {
    case "wristband":
      return <Watch size={22} aria-hidden="true" />;
    case "insole":
      return <Footprints size={22} aria-hidden="true" />;
    case "mcu":
      return <Cpu size={22} aria-hidden="true" />;
    case "gsm":
      return <Radio size={22} aria-hidden="true" />;
    default:
      return <Shield size={22} aria-hidden="true" />;
  }
}

export function ComponentsExplorer() {
  const [selected, setSelected] = useState<ComponentId>("wristband");
  const info = COMPONENTS.find((c) => c.id === selected) || COMPONENTS[0];

  return (
    <div>
      <div className="hs-comp-grid" role="tablist" aria-label="HypoShield hardware components">
        {COMPONENTS.map((comp) => (
          <button
            key={comp.id}
            type="button"
            role="tab"
            aria-selected={selected === comp.id}
            className={`hs-comp-btn ${selected === comp.id ? "active" : ""}`}
            onClick={() => setSelected(comp.id)}
          >
            <div style={{ color: "var(--teal)" }}>{componentIcon(comp.id)}</div>
            <span>{comp.name}</span>
          </button>
        ))}
      </div>

      <div className="hs-comp-panel" role="tabpanel">
        <div className="hs-comp-art">
          <ComponentDiagram id={info.id} />
        </div>
        <div>
          <span className="hs-kicker" style={{ marginBottom: 4 }}>
            {info.role}
          </span>
          <h3 style={{ fontSize: 22, fontWeight: 800 }}>{info.name}</h3>
          <p
            style={{
              marginTop: 10,
              color: "var(--ink-secondary)",
              fontSize: 15.5,
            }}
          >
            {info.detail}
          </p>
          <div className="hs-accuracy-note">{info.note}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   5. Interactive Demo (Highlight) — Simulation with Illustrative Values
   --------------------------------------------------------------------------- */
type SimState = "normal" | "warning" | "emergency";

export function InteractiveDemo() {
  const [glucose, setGlucose] = useState(92);
  const [heartRate, setHeartRate] = useState(74);
  const [sweat, setSweat] = useState(18);
  const [balance, setBalance] = useState(92);

  // Exact rules from spec:
  // Emergency: glucose < 54 mg/dL OR loss of balance (balance < 35%)
  // Early alert: glucose < 70 mg/dL
  // Normal: otherwise
  const fallImminent = balance < 35;
  const severeLow = glucose < 54;
  const earlyLow = glucose < 70;

  const state: SimState =
    severeLow || fallImminent ? "emergency" : earlyLow ? "warning" : "normal";

  const supportingSigns: string[] = [];
  if (heartRate >= 100) supportingSigns.push("elevated heart rate");
  if (sweat >= 60) supportingSigns.push("high sweat level");

  let statusTitle = "Normal";
  let statusReason = "Readings are inside the illustrative safe range. Monitoring continues quietly.";
  if (state === "warning") {
    statusTitle = "Early alert";
    statusReason =
      supportingSigns.length > 0
        ? `Glucose is below 70 mg/dL with ${supportingSigns.join(" and ")}. Follow your medical plan and recheck.`
        : "Glucose is below 70 mg/dL. Wristband vibrates gently to prompt an early check.";
  } else if (state === "emergency") {
    statusTitle = "Emergency";
    const triggers: string[] = [];
    if (severeLow) triggers.push("glucose below 54 mg/dL");
    if (fallImminent) triggers.push("loss of balance detected");
    statusReason = `Triggered by ${triggers.join(" and ")}. Urgent alert sent${
      fallImminent ? " and hip airbag inflated." : "."
    }`;
  }

  const smsBody =
    state === "normal"
      ? `No SMS sent in Normal state. Caregiver notifications stay quiet while glucose is ${glucose} mg/dL and balance is stable (${balance}%).`
      : state === "warning"
      ? `[HypoShield EARLY ALERT — Sample] Low glucose detected (${glucose} mg/dL, HR ${heartRate} bpm, Sweat ${sweat}%). Please check in with the wearer. Dummy location: Demo Park Gate, Sample Road (28.4595° N, 77.0266° E).`
      : `[HypoShield EMERGENCY — Sample] ${
          fallImminent ? "FALL IMMINENT / AIRBAG DEPLOYED. " : ""
        }Glucose ${glucose} mg/dL · Balance ${balance}% · HR ${heartRate} bpm. Please call immediately or dial 112 if unresponsive. Dummy location: Demo Park Gate, Sample Road (28.4595° N, 77.0266° E).`;

  const applyPreset = (preset: SimState) => {
    if (preset === "normal") {
      setGlucose(92);
      setHeartRate(74);
      setSweat(18);
      setBalance(92);
    } else if (preset === "warning") {
      setGlucose(64);
      setHeartRate(106);
      setSweat(68);
      setBalance(72);
    } else {
      setGlucose(48);
      setHeartRate(124);
      setSweat(85);
      setBalance(22);
    }
  };

  return (
    <div className="hs-demo-wrap">
      <div className={`hs-demo-banner ${state}`} role="status" aria-live="polite">
        <div className="hs-status-pill">
          {state === "normal" && <ShieldCheck size={20} aria-hidden="true" />}
          {state === "warning" && <AlertTriangle size={20} aria-hidden="true" />}
          {state === "emergency" && <ShieldAlert size={20} aria-hidden="true" />}
          <span>{statusTitle}</span>
        </div>
        <span className="hs-sim-label">Simulation with illustrative values</span>
      </div>

      <div className="hs-demo-body">
        {/* Controls */}
        <div className="hs-demo-controls">
          <div>
            <span
              style={{
                display: "block",
                fontSize: 12.5,
                fontWeight: 700,
                color: "var(--ink-muted)",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                marginBottom: 8,
              }}
            >
              Quick test scenarios
            </span>
            <div className="hs-presets">
              <button
                type="button"
                className="hs-preset-btn"
                onClick={() => applyPreset("normal")}
              >
                Normal
              </button>
              <button
                type="button"
                className="hs-preset-btn"
                onClick={() => applyPreset("warning")}
              >
                Early alert (&lt;70)
              </button>
              <button
                type="button"
                className="hs-preset-btn"
                onClick={() => applyPreset("emergency")}
              >
                Emergency (fall / &lt;54)
              </button>
            </div>
          </div>

          <div className="hs-slider-group">
            <div className="hs-slider-top">
              <label htmlFor="sim-glucose">Glucose (from CGM sensor)</label>
              <span
                className={`hs-slider-val ${
                  glucose < 54 ? "emergency" : glucose < 70 ? "warning" : "normal"
                }`}
              >
                {glucose} mg/dL
              </span>
            </div>
            <input
              id="sim-glucose"
              type="range"
              min={40}
              max={140}
              value={glucose}
              className={`hs-range ${
                glucose < 54 ? "emergency" : glucose < 70 ? "warning" : ""
              }`}
              onChange={(e) => setGlucose(Number(e.target.value))}
            />
            <div className="hs-slider-scale">
              <span>40 (very low)</span>
              <span>54 Emergency</span>
              <span>70 Alert</span>
              <span>140</span>
            </div>
          </div>

          <div className="hs-slider-group">
            <div className="hs-slider-top">
              <label htmlFor="sim-hr">Heart rate</label>
              <span
                className={`hs-slider-val ${
                  heartRate >= 100 ? "warning" : "normal"
                }`}
              >
                {heartRate} bpm
              </span>
            </div>
            <input
              id="sim-hr"
              type="range"
              min={55}
              max={145}
              value={heartRate}
              className={`hs-range ${heartRate >= 100 ? "warning" : ""}`}
              onChange={(e) => setHeartRate(Number(e.target.value))}
            />
            <div className="hs-slider-scale">
              <span>55 bpm</span>
              <span>Resting</span>
              <span>100+ elevated</span>
              <span>145 bpm</span>
            </div>
          </div>

          <div className="hs-slider-group">
            <div className="hs-slider-top">
              <label htmlFor="sim-sweat">Sweat level</label>
              <span
                className={`hs-slider-val ${sweat >= 60 ? "warning" : "normal"}`}
              >
                {sweat}%
              </span>
            </div>
            <input
              id="sim-sweat"
              type="range"
              min={0}
              max={100}
              value={sweat}
              className={`hs-range ${sweat >= 60 ? "warning" : ""}`}
              onChange={(e) => setSweat(Number(e.target.value))}
            />
            <div className="hs-slider-scale">
              <span>0% dry</span>
              <span>60%+ high sweat</span>
              <span>100%</span>
            </div>
          </div>

          <div className="hs-slider-group">
            <div className="hs-slider-top">
              <label htmlFor="sim-balance">Balance stability (smart insole)</label>
              <span
                className={`hs-slider-val ${balance < 35 ? "emergency" : "normal"}`}
              >
                {balance}%
              </span>
            </div>
            <input
              id="sim-balance"
              type="range"
              min={0}
              max={100}
              value={balance}
              className={`hs-range ${balance < 35 ? "emergency" : ""}`}
              onChange={(e) => setBalance(Number(e.target.value))}
            />
            <div className="hs-slider-scale">
              <span>0% fall</span>
              <span>&lt;35% Loss of balance</span>
              <span>100% steady</span>
            </div>
          </div>

          <p style={{ fontSize: 13.5, color: "var(--ink-secondary)" }}>
            <Activity
              size={14}
              aria-hidden="true"
              style={{ display: "inline", verticalAlign: "-2px", marginRight: 6 }}
            />
            {statusReason}
          </p>
        </div>

        {/* Live Visual Outputs */}
        <div className="hs-demo-outputs">
          <div className="hs-output-pair">
            <div className="hs-visual-card">
              <div className="hs-visual-title">Wristband Alert</div>
              <DemoWristbandVisual
                state={state}
                glucose={glucose}
                heartRate={heartRate}
              />
              <div className="hs-visual-state">
                {state === "normal"
                  ? "Still · Calm display"
                  : state === "warning"
                  ? "Gentle vibration alert"
                  : "Urgent vibration + beep"}
              </div>
            </div>

            <div className="hs-visual-card">
              <div className="hs-visual-title">Waist Airbag Belt</div>
              <DemoAirbagVisual inflated={fallImminent} state={state} />
              <div
                className="hs-visual-state"
                style={{ color: fallImminent ? "var(--red)" : undefined }}
              >
                {fallImminent
                  ? "INFLATED — protecting hips"
                  : "Standby — ready if fall occurs"}
              </div>
            </div>
          </div>

          <div className="hs-sms-card">
            <div className="hs-sms-head">
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 700, color: "var(--navy)" }}>
                <MessageSquare size={14} aria-hidden="true" />
                Sample Caregiver SMS (GSM + GPS)
              </span>
              <span>
                {state === "normal" ? (
                  "Standby"
                ) : (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <Bell size={12} aria-hidden="true" />
                    Dummy location
                  </span>
                )}
              </span>
            </div>
            <div className={`hs-sms-bubble ${state}`}>{smsBody}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
