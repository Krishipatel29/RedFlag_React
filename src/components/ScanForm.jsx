// =====================================================================
// ScanForm.jsx
// The textarea + "Run scan" button. This is a "controlled component":
// the textarea's value is driven by React state (useState), not by the
// DOM itself. Every keystroke updates `text` in App.jsx via the
// onTextChange prop, and the textarea always shows whatever `text` is.
// =====================================================================

export default function ScanForm({ text, onTextChange, onScan }) {
  return (
    <section className="card">
      <label htmlFor="input">Paste the message</label>
      <textarea
        id="input"
        placeholder="Dear Customer, your account has been suspended. Click here immediately to verify your password: http://paypa1-secure.com/login ..."
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
      />
      <div className="actions">
        <span className="hint">Checked entirely in your browser — nothing is sent anywhere.</span>
        <button className="scan" onClick={onScan}>
          Run scan
        </button>
      </div>
    </section>
  );
}
