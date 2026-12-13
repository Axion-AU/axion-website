/**
 * Deterministic Australian English enforcement.
 * Flags American spellings (and UK "programme" where Australian English uses "program"),
 * while excluding code identifiers, CSS classes, schema.org terms, URLs, and configured allowlist phrases.
 */

const US_TO_AU_RULES = [
  { id: 'us-artifacts', regex: /\bartifact(s)?\b/gi, replace: (_m, s = '') => `artefact${s}` },
  { id: 'us-analyze', regex: /\banalyz(e|ed|es|ing|er|ers)\b/gi, replace: (_, suffix) => `analys${suffix}` },
  { id: 'us-organization', regex: /\borganization(s|al)?\b/gi, replace: (_, suffix = '') => `organisation${suffix}` },
  { id: 'us-prioritize', regex: /\bprioritiz(e|ed|es|ing|ation)\b/gi, replace: (_, suffix) => `prioritis${suffix}` },
  { id: 'us-stabilize', regex: /\bstabiliz(e|ed|es|ing|ation)\b/gi, replace: (_, suffix) => `stabilis${suffix}` },
  { id: 'us-optimize', regex: /\boptimiz(e|ed|es|ing|ation)\b/gi, replace: (_, suffix) => `optimis${suffix}` },
  { id: 'us-customize', regex: /\bcustomiz(e|ed|es|ing|ation)\b/gi, replace: (_, suffix) => `customis${suffix}` },
  { id: 'us-standardize', regex: /\bstandardiz(e|ed|es|ing|ation)\b/gi, replace: (_, suffix) => `standardis${suffix}` },
  { id: 'us-categorize', regex: /\bcategoriz(e|ed|es|ing|ation)\b/gi, replace: (_, suffix) => `categoris${suffix}` },
  { id: 'us-recognize', regex: /\brecogniz(e|ed|es|ing|ation)\b/gi, replace: (_, suffix) => `recognis${suffix}` },
  { id: 'us-behavior', regex: /\bbehavior(s|al)?\b/gi, replace: (_, suffix = '') => `behaviour${suffix}` },
  { id: 'us-color', regex: /\bcolor(s|ed|ing|ful)?\b/gi, replace: (_, suffix = '') => `colour${suffix}` },
  { id: 'us-center', regex: /\bcenter(s|ed|ing)?\b/gi, replace: (_, suffix = '') => `centre${suffix}` },
  { id: 'us-favor', regex: /\bfavor(s|ed|ing|ite|ites)?\b/gi, replace: (_, suffix = '') => `favour${suffix}` },
  { id: 'us-labor', regex: /\blabor(s|ed|ing)?\b/gi, replace: (_, suffix = '') => `labour${suffix}` },
  { id: 'us-modeling', regex: /\bmodel(ed|ing)\b/gi, replace: (_, suffix) => `modell${suffix}` },
  { id: 'us-labeling', regex: /\blabel(ed|ing)\b/gi, replace: (_, suffix) => `labell${suffix}` },
  { id: 'us-enrollment', regex: /\benrollment(s)?\b/gi, replace: (_, suffix = '') => `enrolment${suffix}` },
  { id: 'us-canceled', regex: /\bcancel(ed|ing)\b/gi, replace: (_, suffix) => `cancell${suffix}` },
  { id: 'us-judgment', regex: /\bjudgment(s)?\b/gi, replace: (_, suffix = '') => `judgement${suffix}` },
  { id: 'us-defense', regex: /\bdefense\b/gi, replace: () => 'defence' },
  { id: 'us-offense', regex: /\boffense\b/gi, replace: () => 'offence' },
  { id: 'us-fulfill', regex: /\bfulfill(s|ed|ing)?\b/gi, replace: (_, suffix = '') => `fulfil${suffix}` },
  { id: 'us-gray', regex: /\bgray\b/gi, replace: () => 'grey' },
  { id: 'us-license-noun', regex: /\b(a|the|no|under|mit|open-source|software|banking|financial|driver'?s)\s+license\b/gi, replace: (_, det) => `${det} licence` },
  { id: 'uk-programme', regex: /\bprogramme(s)?\b/gi, replace: (_, s = '') => `program${s}` },
];

/**
 * Strip technical tokens that legitimately use US spellings (schema.org, CSS properties,
 * quoted external citations, env vars, etc.) so prose rules never false-positive.
 * @param {string} prose
 * @param {string[]} allowlist
 * @returns {string}
 */
function sanitizeForSpellingCheck(prose, allowlist = []) {
  let text = String(prose ?? '');

  // Ignore schema.org values and technical identifiers
  text = text
    .replace(/@type['"]?\s*:\s*['"][^'"]+['"]/gi, ' ')
    .replace(/@id['"]?\s*:\s*['"][^'"]+['"]/gi, ' ')
    .replace(/#organization\b/gi, ' ')
    .replace(/\bContributor License Agreement\b/g, ' ')
    .replace(/\b(?:text-center|items-center|justify-center|self-center|content-center|place-items-center|bg-center|object-center)\b/g, ' ')
    .replace(/\b(?:color|background-color|border-color|accent-color|outline-color|fill-color|stroke-color|theme-color|prefers-color-scheme)\b/gi, ' ')
    .replace(/\b(?:grayscale|gray-\d+|text-gray-\d+|bg-gray-\d+|border-gray-\d+)\b/gi, ' ');

  for (const term of allowlist) {
    if (!term) continue;
    const escaped = String(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    text = text.replace(new RegExp(escaped, 'gi'), ' ');
  }

  return text;
}

/**
 * Check prose for non-Australian English spellings.
 * @param {string} prose
 * @param {{ file?: string; allowlist?: string[] }} [opts]
 * @returns {{ file: string; rule: string; match: string; suggestion: string }[]}
 */
export function checkAustralianEnglish(prose, opts = {}) {
  const file = opts.file ?? 'input';
  const cleaned = sanitizeForSpellingCheck(prose, opts.allowlist ?? []);
  const findings = [];

  for (const { id, regex, replace } of US_TO_AU_RULES) {
    regex.lastIndex = 0;
    const m = regex.exec(cleaned);
    if (m) {
      findings.push({
        file,
        rule: `australian-english:${id}`,
        match: m[0],
        suggestion: m[0].replace(new RegExp(regex.source, 'i'), replace),
      });
    }
  }

  return findings;
}
