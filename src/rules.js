// =====================================================================
// rules.js — the phishing-detection logic, kept OUTSIDE React on purpose.
// This is plain JavaScript: no React here at all. Components will just
// import and call these functions. Separating "logic" from "UI" like
// this is a common real-world pattern, not a React-specific thing.
// =====================================================================

// ---- Rule data ---------------------------------------------------------

const URGENCY_PHRASES = [
  "act now", "act immediately", "verify immediately", "immediate action required",
  "account will be suspended", "account has been suspended", "final notice",
  "limited time", "click here immediately", "urgent action", "respond within 24 hours",
  "your account will be closed", "unusual activity detected", "unauthorized activity"
];

const CREDENTIAL_WORDS = [
  "password", "otp", "one time password", "one-time password", "pin code",
  "card number", "cvv", "social security number", "ssn", "bank details",
  "login details", "aadhaar number", "atm pin"
];

const GENERIC_GREETINGS = [
  "dear customer", "dear user", "dear valued customer", "dear account holder",
  "dear sir/madam", "dear sir or madam", "dear member"
];

const SHORTENER_DOMAINS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "ow.ly"];

const BRANDS = ["paypal", "amazon", "google", "microsoft", "apple", "netflix", "bank"];

// ---- Individual detector functions -------------------------------------
// Each one just takes the raw text and returns an array of matched
// substrings (empty array = rule did not fire). Plain functions —
// nothing here needs to know about React.

function findMatches(text, phrases) {
  const lower = text.toLowerCase();
  const found = [];
  phrases.forEach((p) => {
    let idx = lower.indexOf(p);
    while (idx !== -1) {
      found.push(text.substr(idx, p.length));
      idx = lower.indexOf(p, idx + p.length);
    }
  });
  return found;
}

function findLookalikeDomains(text) {
  // crude leetspeak normalizer: 0->o, 1->l, 3->e, 4->a, 5->s
  const leet = { 0: "o", 1: "l", 3: "e", 4: "a", 5: "s" };
  const urlPattern = /\b[a-z0-9.-]+\.(com|net|org|in|co|info|xyz)\b/gi;
  const matches = text.match(urlPattern) || [];
  const hits = [];
  matches.forEach((domain) => {
    const normalized = domain
      .toLowerCase()
      .split("")
      .map((ch) => leet[ch] || ch)
      .join("");
    BRANDS.forEach((brand) => {
      const isExactBrandDomain =
        normalized === `${brand}.com` || normalized.endsWith(`.${brand}.com`);
      if (normalized.includes(brand) && !isExactBrandDomain) {
        hits.push(domain);
      }
    });
  });
  return [...new Set(hits)];
}

function findShortenedLinks(text) {
  const lower = text.toLowerCase();
  return SHORTENER_DOMAINS.filter((d) => lower.includes(d));
}

function findExcessivePunctuation(text) {
  const bangs = (text.match(/!/g) || []).length;
  return bangs >= 3 ? [`${bangs} exclamation marks`] : [];
}

function findShoutingWords(text) {
  return text.match(/\b[A-Z]{4,}\b/g) || [];
}

// ---- The rulebook -------------------------------------------------------
// This array is the single source of truth: to add a new check later,
// add one object here — nothing else in the app needs to change.

export const RULES = [
  {
    id: "urgency",
    label: "Urgency / pressure language",
    weight: 2,
    severity: "severe",
    explain: (hits) =>
      `Uses pressure phrasing designed to make you act before thinking: "${hits[0]}"${
        hits.length > 1 ? ` (+${hits.length - 1} more)` : ""
      }.`,
    test: (text) => findMatches(text, URGENCY_PHRASES),
  },
  {
    id: "credentials",
    label: "Asks for sensitive credentials",
    weight: 3,
    severity: "severe",
    explain: (hits) =>
      `Directly requests sensitive information: "${hits[0]}"${
        hits.length > 1 ? ` (+${hits.length - 1} more)` : ""
      }. Legitimate services never ask for this over email/text.`,
    test: (text) => findMatches(text, CREDENTIAL_WORDS),
  },
  {
    id: "lookalike",
    label: "Lookalike / spoofed domain",
    weight: 3,
    severity: "severe",
    explain: (hits) => `Link domain mimics a known brand but isn't the real one: "${hits[0]}".`,
    test: (text) => findLookalikeDomains(text),
  },
  {
    id: "shortener",
    label: "Shortened link",
    weight: 1,
    severity: "mild",
    explain: (hits) =>
      `Uses a link-shortening service ("${hits[0]}") which hides the real destination.`,
    test: (text) => findShortenedLinks(text),
  },
  {
    id: "greeting",
    label: "Generic greeting",
    weight: 1,
    severity: "mild",
    explain: (hits) =>
      `Addresses you generically ("${hits[0]}") instead of by name — common in mass phishing sends.`,
    test: (text) => findMatches(text, GENERIC_GREETINGS),
  },
  {
    id: "punctuation",
    label: "Excessive punctuation",
    weight: 1,
    severity: "mild",
    explain: (hits) =>
      `Unusually heavy punctuation (${hits[0]}) — a common attention-grabbing tactic.`,
    test: (text) => findExcessivePunctuation(text),
  },
  {
    id: "shouting",
    label: "ALL-CAPS shouting",
    weight: 1,
    severity: "mild",
    explain: (hits) =>
      `Contains shouted words in all caps: ${hits.slice(0, 3).join(", ")}${
        hits.length > 3 ? ", ..." : ""
      }.`,
    test: (text) => findShoutingWords(text),
  },
];

// ---- The main entry point components will call --------------------------
// Takes raw text, runs every rule, returns a plain JS object describing
// the result. No React, no DOM — just data in, data out. That's what
// makes this easy to test and easy to explain in an interview.

export function runScan(text) {
  const results = RULES.map((rule) => ({ rule, hits: rule.test(text) })).filter(
    (r) => r.hits.length > 0
  );
  const score = results.reduce((sum, r) => sum + r.rule.weight, 0);

  let risk = "low";
  let stampText = "CLEARED";
  if (score >= 7) {
    risk = "high";
    stampText = "HIGH RISK";
  } else if (score >= 3) {
    risk = "medium";
    stampText = "FLAGGED";
  }

  return { results, score, risk, stampText };
}

// ---- Small helper used by the annotated-message view ---------------------
// Given the original text and the results from runScan, this builds a
// list of {start, end, severity} character ranges to highlight. It does
// NOT touch the DOM — it just returns plain data, which the React
// component below turns into <mark> elements.

export function buildHighlightSpans(text, results) {
  const spans = [];
  results.forEach(({ rule, hits }) => {
    hits.forEach((hit) => {
      const idx = text.indexOf(hit);
      if (idx !== -1) spans.push({ start: idx, end: idx + hit.length, severity: rule.severity });
    });
  });
  spans.sort((a, b) => a.start - b.start);
  return spans;
}
