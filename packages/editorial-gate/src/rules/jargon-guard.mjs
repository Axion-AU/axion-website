/**
 * Configurable jargon and acronym guard.
 * Flags internal shorthand or unexplained domain acronyms when a page uses them
 * without expanding or explaining them in plain English on that same page.
 */

export const DEFAULT_JARGON_RULES = [
  {
    id: 'jargon-on-call-fde',
    pattern: /\bOn-call FDE\b/,
    message: 'Spell out and explain "On-call engineering" in plain English instead of "On-call FDE".',
  },
  {
    id: 'jargon-slc',
    pattern: /\bSLC\b/,
    requiresOnPage: /\bSimple,\s*Lovable,\s*Complete\b/i,
    message: 'Expand "SLC" as "Simple, Lovable, Complete" on first use on the page.',
  },
  {
    id: 'jargon-gtfs',
    pattern: /\bGTFS\b/,
    requiresOnPage: /(?:General Transit Feed Specification|timetable feed|public transport timetable)/i,
    message: 'Expand "GTFS" (General Transit Feed Specification) or explain it as timetable data on the page.',
  },
  {
    id: 'jargon-lga',
    pattern: /\bLGA\b/,
    requiresOnPage: /(?:local government area|council area)/i,
    message: 'Expand "LGA" as "local government area" on the page.',
  },
  {
    id: 'jargon-rft',
    pattern: /\bRFT\b/,
    requiresOnPage: /\bRequest for Tender\b/i,
    message: 'Expand "RFT" as "Request for Tender" on the page.',
  },
  {
    id: 'jargon-oaic',
    pattern: /\bOAIC\b/,
    requiresOnPage: /\bOffice of the Australian Information Commissioner\b/i,
    message: 'Expand "OAIC" as "Office of the Australian Information Commissioner" on the page.',
  },
  {
    id: 'jargon-nli',
    pattern: /\bNLI\b/,
    requiresOnPage: /\bnatural language inference\b/i,
    message: 'Expand "NLI" as "natural language inference" on the page.',
  },
  {
    id: 'jargon-cdp',
    pattern: /\bheadless Chrome CDP\b|\bCDP\b/,
    requiresOnPage: /(?:Chrome DevTools Protocol|browser automation)/i,
    message: 'Expand "CDP" (Chrome DevTools Protocol) or describe it in plain English.',
  },
  {
    id: 'jargon-pos',
    pattern: /\bPOS\b/,
    requiresOnPage: /\bpoint[- ]of[- ]sale\b/i,
    message: 'Expand "POS" as "point-of-sale" on the page.',
  },
  {
    id: 'jargon-aeo-geo',
    pattern: /\b(?:AEO|GEO)\b/,
    requiresOnPage: /(?:AI answer|AI search|Answer Engine|Generative Engine|AI assistants?)/i,
    message: 'Explain AEO/GEO in plain English (optimised for search engines and AI answers) on the page.',
  },
  {
    id: 'jargon-w1-w3',
    pattern: /\bW1\s+to\s+W3\b/,
    message: 'Explain remediation priority labels in plain English instead of unexplained "W1 to W3".',
  },
  {
    id: 'jargon-internal-signal-terms',
    pattern: /\b(?:ground rows|policy grinds)\b/i,
    message: 'Replace internal Signal terms ("ground rows", "policy grinds") with plain-English explanations.',
  },
  {
    id: 'jargon-adaptive-coach-unexplained',
    pattern: /\badaptive coach\b/i,
    requiresOnPage: /(?:adaptive coaching|coaching engine|shared coaching|personalised coaching)/i,
    message: 'Describe the shared coaching foundation in plain English instead of bare "adaptive coach".',
  },
];

/**
 * Check extracted visible text for unexplained jargon or acronyms.
 * @param {string} text
 * @param {{ file?: string; jargonRules?: typeof DEFAULT_JARGON_RULES }} [opts]
 * @returns {{ file: string; rule: string; match: string; message: string }[]}
 */
export function checkJargon(text, opts = {}) {
  const file = opts.file ?? 'input';
  const rules = opts.jargonRules ?? DEFAULT_JARGON_RULES;
  const input = String(text ?? '');
  const findings = [];

  for (const item of rules) {
    const m = input.match(item.pattern);
    if (!m) continue;
    if (item.requiresOnPage && item.requiresOnPage.test(input)) continue;
    findings.push({
      file,
      rule: `jargon:${item.id}`,
      match: m[0],
      message: item.message,
    });
  }

  return findings;
}
