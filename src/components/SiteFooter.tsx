import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="hs-footer">
      <div className="hs-container hs-footer-inner">
        <div>
          <strong style={{ color: "var(--navy)" }}>HypoShield</strong> — Smart
          Hypoglycaemia Prediction and Injury Protection System
          <span style={{ display: "block", marginTop: 2, fontSize: 12.5 }}>
            Concept project by Tamanna Prakash (Class X, The S.D Public School)
            · MANAK-INSPIRE 2026–27 · Not a tested medical device.
          </span>
        </div>
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
          <Link href="/#demo">Try the demo</Link>
          <Link href="/#first-aid">First aid</Link>
          <Link href="/#limitations">Limitations</Link>
        </div>
      </div>
    </footer>
  );
}
