// =====================================================================
// App.jsx — the top-level component. This is where state LIVES.
//
// Big-picture React idea used here: "lift state up". Both ScanForm and
// ScanReport need access to the same data (the message text, the scan
// result), so instead of each managing its own copy, App.jsx holds it
// once and passes it DOWN to children as props. Children send changes
// back UP by calling functions App.jsx passed them (onTextChange, onScan).
//
//        App.jsx  (owns: text, scan)
//        /   |        \
//  ScanForm ScanReport  CaseLog
//   (types)  (displays)  (saves + lets you re-open old scans)
// =====================================================================

import { useState } from "react";
import { runScan } from "./rules";
import ScanForm from "./components/ScanForm";
import ScanReport from "./components/ScanReport";
import CaseLog from "./components/CaseLog";
import "./App.css";

function App() {
  // useState gives us a piece of state (`text`) and a setter function
  // (`setText`). Calling setText tells React "this changed, please
  // re-render anything that depends on it."
  const [text, setText] = useState("");

  // `scan` is null until the user clicks "Run scan" at least once.
  const [scan, setScan] = useState(null);

  function handleScan() {
    const trimmed = text.trim();
    if (!trimmed) return;
    setScan(runScan(trimmed)); // pure function from rules.js — no React inside it
  }

  function handleSelectHistory(oldText) {
    // Re-run the scan on an old message when you click it in the case log,
    // so the report above updates to match — same handleScan logic, just
    // fed a different piece of text instead of the live textarea value.
    setText(oldText);
    setScan(runScan(oldText));
  }

  return (
    <>
      <header>
        <div className="eyebrow">Rule-based awareness tool — no data leaves your browser</div>
        <h1>
          RedFlag <span>// message risk scanner</span>
        </h1>
        <p className="lede">
          Paste a suspicious email or text message. RedFlag checks it against a
          set of known phishing patterns — urgency language, credential
          requests, lookalike links — and shows you exactly what it found.
        </p>
      </header>

      <main>
        <ScanForm text={text} onTextChange={setText} onScan={handleScan} />

        <ScanReport text={text} scan={scan} />

        {/* We only add a case-log entry once a scan has actually run. */}
        <CaseLog
          latestEntry={
            scan ? { text: text.trim(), score: scan.score, risk: scan.risk, stampText: scan.stampText, ts: Date.now() } : null
          }
          onSelect={handleSelectHistory}
        />
      </main>

      <footer>
        RedFlag is a rule-based educational tool. It flags common phishing
        patterns; it does not guarantee a message is safe or unsafe. When in
        doubt, verify through an official channel.
      </footer>
    </>
  );
}

export default App;
