// =====================================================================
// AnnotatedMessage.jsx
// Takes the original text + the scan results, and re-renders the text
// with <mark> around every suspicious phrase. This is a good example of
// "derived UI": we don't store the highlighted HTML anywhere — every
// render, we recompute it fresh from (text, results) using plain props.
// =====================================================================

import { buildHighlightSpans } from "../rules";

export default function AnnotatedMessage({ text, results }) {
  const spans = buildHighlightSpans(text, results);

  // Walk through the text once, slicing it into plain segments and
  // highlighted segments based on the spans we just computed.
  const pieces = [];
  let cursor = 0;

  spans.forEach((span, i) => {
    if (span.start < cursor) return; // skip overlapping spans
    if (span.start > cursor) {
      pieces.push(
        <span key={`plain-${i}`}>{text.slice(cursor, span.start)}</span>
      );
    }
    pieces.push(
      <mark
        key={`mark-${i}`}
        className={span.severity === "severe" ? "severe" : ""}
      >
        {text.slice(span.start, span.end)}
      </mark>
    );
    cursor = span.end;
  });

  if (cursor < text.length) {
    pieces.push(<span key="plain-last">{text.slice(cursor)}</span>);
  }

  // Notice: no dangerouslySetInnerHTML anywhere. We build an array of
  // real React elements (<mark>, <span>) instead of raw HTML strings —
  // this is the React-safe way to do "highlight some words" instead of
  // manually writing innerHTML like the vanilla-JS version did.
  return <div className="annotated">{pieces}</div>;
}
