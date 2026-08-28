// =====================================================================
// CaseLog.jsx
// Shows past scans (the "history"). This is the trickiest component
// concept-wise, because it combines THREE ideas:
//   1. useState  — holding the history array in memory
//   2. useEffect — syncing that state to localStorage automatically
//   3. Lifting a click back up to App.jsx via a prop function
// =====================================================================

import { useState, useEffect } from "react";

const HISTORY_KEY = "redflag-history-v1";
const MAX_HISTORY = 10;

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  } catch {
    return [];
  }
}

export default function CaseLog({ latestEntry, onSelect }) {
  // history starts as whatever was already saved from a previous visit.
  // The function passed to useState (loadHistory) only runs ONCE, on
  // the first render — not on every re-render. That's the "lazy
  // initial state" pattern.
  const [history, setHistory] = useState(loadHistory);

  // useEffect runs AFTER render, whenever something in its dependency
  // array ([latestEntry]) changes. Here: every time App.jsx hands us a
  // new scan result, we add it to the front of history and persist the
  // whole array to localStorage. This keeps "state" and "saving state"
  // as two separate concerns instead of tangled together.
  useEffect(() => {
    if (!latestEntry) return; // nothing scanned yet — do nothing
    setHistory((prev) => {
      const next = [latestEntry, ...prev].slice(0, MAX_HISTORY);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latestEntry]);

  function handleClear() {
    localStorage.removeItem(HISTORY_KEY);
    setHistory([]);
  }

  if (history.length === 0) {
    return (
      <section>
        <div className="history-title">Case log</div>
        <p className="history-empty">No scans yet — run one above and it'll show up here.</p>
      </section>
    );
  }

  return (
    <section>
      <div className="history-title">Case log</div>
      <div className="history-list">
        {history.map((entry, i) => {
          const snippet = entry.text.replace(/\s+/g, " ").trim().slice(0, 70);
          const date = new Date(entry.ts).toLocaleString();
          return (
            // onClick calls onSelect, a function App.jsx gave us as a
            // prop. This is how a CHILD component can tell its PARENT
            // "something happened" — the child never touches the
            // parent's state directly, it just calls the function.
            <button
              className="history-item"
              key={entry.ts + "-" + i}
              onClick={() => onSelect(entry.text)}
            >
              <span className="history-snippet">
                {snippet}
                {entry.text.length > 70 ? "…" : ""} — {date}
              </span>
              <span className={`history-badge ${entry.risk}`}>{entry.stampText}</span>
            </button>
          );
        })}
      </div>
      <button className="clear-history" onClick={handleClear}>
        Clear case log
      </button>
    </section>
  );
}
