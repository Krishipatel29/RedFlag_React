// =====================================================================
// ScanReport.jsx
// The "report card" shown after a scan: score, stamp (CLEARED / FLAGGED
// / HIGH RISK), the annotated message, and the findings list. This
// component owns no state — it just receives the latest scan result as
// a prop from App.jsx and displays it. That's a common React pattern:
// push state UP to the nearest shared parent, keep children "dumb".
// =====================================================================

import AnnotatedMessage from "./AnnotatedMessage";
import Findings from "./Findings";

export default function ScanReport({ text, scan }) {
  // scan is null until the first scan runs — App.jsx controls that.
  if (!scan) return null;

  return (
    <section className="report show">
      <div className="report-head">
        <div>
          <div className="report-title">Scan report</div>
          <div className="score-line">Score: {scan.score}</div>
        </div>
        <span className={`stamp ${scan.risk}`}>{scan.stampText}</span>
      </div>

      <AnnotatedMessage text={text} results={scan.results} />

      <div className="findings-title">Findings</div>
      <Findings results={scan.results} />
    </section>
  );
}
