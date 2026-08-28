// =====================================================================
// Findings.jsx
// Renders the list of rules that fired. A plain "presentational"
// component: it receives data via props and just displays it — no
// state of its own, no logic beyond mapping over an array.
// =====================================================================

export default function Findings({ results }) {
  if (results.length === 0) {
    return (
      <p className="no-findings">
        No known red flags detected. Still, if something feels off, verify
        through an official channel before acting.
      </p>
    );
  }

  return (
    <div>
      {results.map(({ rule, hits }) => (
        // key={rule.id} — React needs a stable, unique "key" whenever
        // you render a list with .map(), so it can track which item is
        // which across re-renders instead of re-building the whole list.
        <div className="finding" key={rule.id}>
          <span className="wt">+{rule.weight}</span>
          <span>
            <strong>{rule.label}.</strong> {rule.explain(hits)}
          </span>
        </div>
      ))}
    </div>
  );
}
