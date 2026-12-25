"use client";

/**
 * Simple original SVG diagrams for HypoShield.
 * Clean healthcare-technology linework using deep navy, teal, amber, and red (emergency only).
 */

export function HeroSystemDiagram() {
  return (
    <svg
      viewBox="0 0 420 330"
      width="100%"
      role="img"
      aria-label="HypoShield body placement diagram: CGM sensor on arm sending readings to the wristband, smart insole in the shoe, waist airbag belt protecting the hips, and dashed head and shoulder airbags labeled as a proposed extension."
      style={{ height: "auto" }}
    >
      {/* Subtle ground line */}
      <line x1="70" y1="302" x2="220" y2="302" stroke="#b7c6d2" strokeWidth="2" strokeLinecap="round" />

      {/* Proposed Head & Shoulder Airbags (dashed — future extension) */}
      <path
        d="M116 40 C116 14, 174 14, 174 40"
        fill="none"
        stroke="#0b7a75"
        strokeWidth="2"
        strokeDasharray="5 4"
      />
      <ellipse
        cx="109"
        cy="92"
        rx="16"
        ry="10"
        fill="#e6f4f3"
        stroke="#0b7a75"
        strokeWidth="1.6"
        strokeDasharray="4 3"
      />
      <ellipse
        cx="181"
        cy="92"
        rx="16"
        ry="10"
        fill="#e6f4f3"
        stroke="#0b7a75"
        strokeWidth="1.6"
        strokeDasharray="4 3"
      />

      {/* Simple clean human silhouette */}
      <circle cx="145" cy="48" r="22" fill="#e8eef3" stroke="#0f2438" strokeWidth="2.2" />
      <path
        d="M145 70 L145 80 M112 96 C112 82, 178 82, 178 96 L174 176 L116 176 Z"
        fill="#e8eef3"
        stroke="#0f2438"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Arms */}
      <path
        d="M114 96 L92 152 L98 184"
        fill="none"
        stroke="#0f2438"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M114 96 L92 152 L98 184"
        fill="none"
        stroke="#e8eef3"
        strokeWidth="9.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M176 96 L198 152 L192 184"
        fill="none"
        stroke="#0f2438"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M176 96 L198 152 L192 184"
        fill="none"
        stroke="#e8eef3"
        strokeWidth="9.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Legs */}
      <path
        d="M128 176 L124 294 M162 176 L166 294"
        stroke="#0f2438"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M128 176 L124 294 M162 176 L166 294"
        stroke="#e8eef3"
        strokeWidth="11.5"
        strokeLinecap="round"
      />

      {/* Shoes */}
      <rect x="108" y="286" width="28" height="14" rx="6" fill="#0f2438" />
      <rect x="154" y="286" width="28" height="14" rx="6" fill="#0f2438" />

      {/* Smart Insole highlight */}
      <rect x="156" y="294" width="23" height="4" rx="2" fill="#0b7a75" />

      {/* Waist Airbag Belt (hip protection) */}
      <rect
        x="104"
        y="162"
        width="82"
        height="22"
        rx="11"
        fill="#e6f4f3"
        stroke="#0b7a75"
        strokeWidth="2.4"
      />
      <rect x="135" y="166" width="20" height="14" rx="4" fill="#0f2438" />
      <circle cx="145" cy="173" r="2.5" fill="#4fd1c5" />

      {/* CGM Sensor Patch on upper arm */}
      <circle cx="187" cy="126" r="8" fill="#ffffff" stroke="#0b7a75" strokeWidth="2.2" />
      <circle cx="187" cy="126" r="2.5" fill="#0b7a75" />

      {/* Wireless signal arc from CGM to Wristband */}
      <path
        d="M196 130 C212 138, 212 162, 200 170"
        fill="none"
        stroke="#0b7a75"
        strokeWidth="1.6"
        strokeDasharray="3 3"
      />

      {/* Wristband on forearm */}
      <rect x="184" y="170" width="16" height="10" rx="3" fill="#0f2438" />
      <rect x="187" y="172" width="10" height="6" rx="1.5" fill="#0b7a75" />

      {/* Callout lines & crisp labels */}
      <g fontFamily="Inter, system-ui, sans-serif" fontSize="12" fill="#0f2438">
        {/* Proposed head & shoulder */}
        <line x1="176" y1="30" x2="228" y2="30" stroke="#0b7a75" strokeWidth="1.4" strokeDasharray="3 3" />
        <text x="234" y="28" fontWeight="700" fill="#0b7a75">Head &amp; shoulder airbags</text>
        <text x="234" y="44" fontSize="11" fill="#5d7285">Proposed extension</text>

        {/* CGM sensor */}
        <line x1="196" y1="126" x2="228" y2="108" stroke="#3b5166" strokeWidth="1.4" />
        <text x="234" y="106" fontWeight="700">Body CGM sensor</text>
        <text x="234" y="121" fontSize="11" fill="#5d7285">Sends glucose wirelessly</text>

        {/* Wristband */}
        <line x1="201" y1="175" x2="228" y2="162" stroke="#3b5166" strokeWidth="1.4" />
        <text x="234" y="160" fontWeight="700">Wristband display</text>
        <text x="234" y="175" fontSize="11" fill="#5d7285">Receives readings + vibrates</text>

        {/* Waist Airbag Belt */}
        <line x1="186" y1="180" x2="228" y2="216" stroke="#0b7a75" strokeWidth="1.6" />
        <text x="234" y="214" fontWeight="700">Waist airbag belt</text>
        <text x="234" y="229" fontSize="11" fill="#5d7285">Protects hips + GSM/GPS</text>

        {/* Smart Insole */}
        <line x1="181" y1="296" x2="228" y2="278" stroke="#3b5166" strokeWidth="1.4" />
        <text x="234" y="276" fontWeight="700">Smart insole</text>
        <text x="234" y="291" fontSize="11" fill="#5d7285">Detects balance &amp; gait shifts</text>
      </g>
    </svg>
  );
}

export type ComponentId = "wristband" | "insole" | "mcu" | "gsm" | "airbag";

export function ComponentDiagram({ id }: { id: ComponentId }) {
  if (id === "wristband") {
    return (
      <svg viewBox="0 0 180 140" width="160" height="124" aria-hidden="true">
        <rect x="64" y="10" width="52" height="36" rx="8" fill="#0f2438" />
        <rect x="64" y="94" width="52" height="36" rx="8" fill="#0f2438" />
        <rect x="52" y="38" width="76" height="64" rx="14" fill="#12263a" stroke="#0b7a75" strokeWidth="3" />
        <rect x="60" y="48" width="60" height="44" rx="7" fill="#082026" />
        <text x="90" y="69" textAnchor="middle" fill="#6ee7b7" fontFamily="monospace" fontSize="13" fontWeight="700">
          92
        </text>
        <text x="90" y="83" textAnchor="middle" fill="#b6dfd9" fontFamily="sans-serif" fontSize="9">
          mg/dL
        </text>
        <path d="M138 56 C148 64, 148 76, 138 84" fill="none" stroke="#0b7a75" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M148 48 C163 60, 163 80, 148 92" fill="none" stroke="#b6dfd9" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === "insole") {
    return (
      <svg viewBox="0 0 180 140" width="160" height="124" aria-hidden="true">
        <path
          d="M52 28 C52 14, 96 14, 102 36 C108 58, 98 84, 98 106 C98 124, 64 126, 62 104 C60 80, 52 54, 52 28 Z"
          fill="#e6f4f3"
          stroke="#0f2438"
          strokeWidth="2.6"
        />
        {/* Forefoot sensors */}
        <circle cx="70" cy="36" r="5.5" fill="#0b7a75" />
        <circle cx="86" cy="40" r="5.5" fill="#0b7a75" />
        {/* Mid-foot sensors */}
        <circle cx="67" cy="64" r="5" fill="#0b7a75" opacity="0.85" />
        <circle cx="89" cy="66" r="5" fill="#0b7a75" opacity="0.85" />
        {/* Heel sensor */}
        <circle cx="80" cy="102" r="8" fill="#0b7a75" />
        <g fontFamily="Inter, system-ui, sans-serif" fontSize="9.5" fill="#3b5166" fontWeight="600">
          <line x1="94" y1="39" x2="112" y2="39" stroke="#3b5166" strokeWidth="1.2" />
          <text x="116" y="42">Forefoot</text>
          <line x1="96" y1="66" x2="112" y2="66" stroke="#3b5166" strokeWidth="1.2" />
          <text x="116" y="69">Mid-foot</text>
          <line x1="90" y1="102" x2="112" y2="102" stroke="#3b5166" strokeWidth="1.2" />
          <text x="116" y="105">Heel</text>
        </g>
      </svg>
    );
  }

  if (id === "mcu") {
    return (
      <svg viewBox="0 0 180 140" width="160" height="124" aria-hidden="true">
        <rect x="44" y="26" width="92" height="88" rx="10" fill="#e6f4f3" stroke="#0f2438" strokeWidth="2.6" />
        <rect x="66" y="48" width="48" height="44" rx="5" fill="#0f2438" />
        <text x="90" y="74" textAnchor="middle" fill="#ffffff" fontSize="10" fontFamily="monospace" fontWeight="700">
          MCU
        </text>
        {[38, 52, 66, 80, 94].map((y) => (
          <g key={y}>
            <line x1="30" y1={y + 4} x2="44" y2={y + 4} stroke="#0b7a75" strokeWidth="3" strokeLinecap="round" />
            <line x1="136" y1={y + 4} x2="150" y2={y + 4} stroke="#0b7a75" strokeWidth="3" strokeLinecap="round" />
          </g>
        ))}
      </svg>
    );
  }

  if (id === "gsm") {
    return (
      <svg viewBox="0 0 180 140" width="160" height="124" aria-hidden="true">
        <rect x="36" y="40" width="54" height="72" rx="8" fill="#0f2438" />
        <rect x="44" y="48" width="38" height="44" rx="3" fill="#e6f4f3" />
        <line x1="52" y1="60" x2="74" y2="60" stroke="#0b7a75" strokeWidth="3" strokeLinecap="round" />
        <line x1="52" y1="70" x2="70" y2="70" stroke="#3b5166" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="52" y1="79" x2="66" y2="79" stroke="#3b5166" strokeWidth="2.5" strokeLinecap="round" />
        <path
          d="M126 30 C110 30, 98 42, 98 58 C98 78, 126 106, 126 106 C126 106, 154 78, 154 58 C154 42, 142 30, 126 30 Z"
          fill="#e6f4f3"
          stroke="#0b7a75"
          strokeWidth="2.6"
        />
        <circle cx="126" cy="58" r="9" fill="#0b7a75" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 140" width="160" height="124" aria-hidden="true">
      {/* Waist airbag inflated cushions */}
      <ellipse cx="46" cy="74" rx="26" ry="30" fill="#e6f4f3" stroke="#0b7a75" strokeWidth="2.5" />
      <ellipse cx="134" cy="74" rx="26" ry="30" fill="#e6f4f3" stroke="#0b7a75" strokeWidth="2.5" />
      <rect x="46" y="60" width="88" height="28" rx="14" fill="#ffffff" stroke="#0f2438" strokeWidth="2.6" />
      <rect x="74" y="64" width="32" height="20" rx="5" fill="#0f2438" />
      <circle cx="90" cy="74" r="3.5" fill="#0b7a75" />
      <text x="90" y="124" textAnchor="middle" fontSize="10" fill="#3b5166" fontFamily="sans-serif" fontWeight="600">
        Hip-protection belt
      </text>
    </svg>
  );
}

export function DemoWristbandVisual({
  state,
  glucose,
  heartRate,
}: {
  state: "normal" | "warning" | "emergency";
  glucose: number;
  heartRate: number;
}) {
  const accent =
    state === "emergency" ? "#b91c1c" : state === "warning" ? "#b45309" : "#0b7a75";
  const screenText =
    state === "emergency" ? "#fca5a5" : state === "warning" ? "#fcd34d" : "#6ee7b7";
  const statusWord =
    state === "emergency" ? "EMERGENCY" : state === "warning" ? "LOW ALERT" : "NORMAL";
  const buzzClass =
    state === "emergency"
      ? "buzz-emergency"
      : state === "warning"
      ? "buzz-warning"
      : "";

  return (
    <svg
      viewBox="0 0 180 140"
      width="170"
      height="132"
      role="img"
      aria-label={`Wristband showing ${glucose} mg/dL, ${statusWord}`}
      style={{ overflow: "visible" }}
    >
      {state !== "normal" && (
        <>
          <circle
            cx="90"
            cy="70"
            r="52"
            fill="none"
            stroke={accent}
            strokeWidth="2.5"
            className="hs-pulse-ring"
          />
          {state === "emergency" && (
            <circle
              cx="90"
              cy="70"
              r="60"
              fill="none"
              stroke={accent}
              strokeWidth="2"
              className="hs-pulse-ring"
              style={{ animationDelay: "0.35s" }}
            />
          )}
        </>
      )}

      <g className={`hs-wristband-svg ${buzzClass}`}>
        <rect x="64" y="6" width="52" height="36" rx="8" fill="#0f2438" />
        <rect x="64" y="98" width="52" height="36" rx="8" fill="#0f2438" />
        <rect
          x="48"
          y="34"
          width="84"
          height="72"
          rx="15"
          fill="#12263a"
          stroke={accent}
          strokeWidth="3.2"
        />
        <rect x="57" y="43" width="66" height="54" rx="8" fill="#071921" />
        <text
          x="90"
          y="58"
          textAnchor="middle"
          fill={screenText}
          fontFamily="sans-serif"
          fontSize="8.5"
          fontWeight="700"
          letterSpacing="0.06em"
        >
          {statusWord}
        </text>
        <text
          x="90"
          y="78"
          textAnchor="middle"
          fill="#ffffff"
          fontFamily="monospace"
          fontSize="17"
          fontWeight="700"
        >
          {glucose}
        </text>
        <text
          x="90"
          y="90"
          textAnchor="middle"
          fill="#b6c6d4"
          fontFamily="monospace"
          fontSize="8.5"
        >
          mg/dL · {heartRate} bpm
        </text>
      </g>
    </svg>
  );
}

export function DemoAirbagVisual({
  inflated,
  state,
}: {
  inflated: boolean;
  state: "normal" | "warning" | "emergency";
}) {
  const beltColor = inflated ? "#b91c1c" : state === "warning" ? "#b45309" : "#0b7a75";
  const cushionFill = inflated ? "#fdecec" : "#e6f4f3";
  const cushionStroke = inflated ? "#b91c1c" : "#0b7a75";

  return (
    <svg
      viewBox="0 0 180 140"
      width="170"
      height="132"
      role="img"
      aria-label={
        inflated
          ? "Waist airbag belt inflated around hips for fall protection"
          : "Waist airbag belt on standby"
      }
    >
      {/* Proposed head/shoulder airbags (always clearly dashed) */}
      <path
        d="M68 18 C68 4, 112 4, 112 18"
        fill="none"
        stroke="#0b7a75"
        strokeWidth="1.5"
        strokeDasharray="4 3"
        opacity="0.7"
      />
      <circle cx="90" cy="24" r="11" fill="#e8eef3" stroke="#0f2438" strokeWidth="1.8" />
      <path
        d="M68 46 C68 38, 112 38, 112 46 L110 88 L70 88 Z"
        fill="#e8eef3"
        stroke="#0f2438"
        strokeWidth="1.8"
      />
      <path d="M78 88 L76 118 M102 88 L104 118" stroke="#0f2438" strokeWidth="10" strokeLinecap="round" />
      <path d="M78 88 L76 118 M102 88 L104 118" stroke="#e8eef3" strokeWidth="6.5" strokeLinecap="round" />

      {/* Waist airbag cushions — expand smoothly when fall is imminent */}
      <ellipse
        cx="54"
        cy="86"
        rx="24"
        ry="22"
        fill={cushionFill}
        stroke={cushionStroke}
        strokeWidth={inflated ? "2.6" : "1.5"}
        className="hs-airbag-cushion"
        style={{
          transform: inflated ? "scale(1.06)" : "scale(0.32)",
          opacity: inflated ? 1 : 0.28,
        }}
      />
      <ellipse
        cx="126"
        cy="86"
        rx="24"
        ry="22"
        fill={cushionFill}
        stroke={cushionStroke}
        strokeWidth={inflated ? "2.6" : "1.5"}
        className="hs-airbag-cushion"
        style={{
          transform: inflated ? "scale(1.06)" : "scale(0.32)",
          opacity: inflated ? 1 : 0.28,
        }}
      />

      {/* Belt strap & control module */}
      <rect x="64" y="79" width="52" height="14" rx="7" fill="#ffffff" stroke={beltColor} strokeWidth="2.4" />
      <rect x="82" y="81" width="16" height="10" rx="3" fill="#0f2438" />
      <circle cx="90" cy="86" r="2.2" fill={inflated ? "#fca5a5" : "#6ee7b7"} />

      <text
        x="90"
        y="135"
        textAnchor="middle"
        fontSize="9.5"
        fill={inflated ? "#b91c1c" : "#5d7285"}
        fontFamily="sans-serif"
        fontWeight="700"
      >
        {inflated ? "Hip cushions inflated" : "Dashed = proposed head/shoulder"}
      </text>
    </svg>
  );
}
