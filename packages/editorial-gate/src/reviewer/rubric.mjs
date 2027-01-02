export const RUBRIC_VERSION = '2.2.0';
export const MIN_SCORE = 4;
export const MIN_AVERAGE = 4.2;

export const RUBRIC_DIMENSIONS = [
  {
    key: 'customer_first_clarity',
    label: 'Customer-First Clarity',
    criteria:
      'Judge four reader outcomes: the reader receives relevant information; the reader can locate necessary information; the reader can interpret it correctly; and the reader can act on it where appropriate. Apply the Zero-Context Test to the rendered page alone, opening viewport first then full page, without relying on the brief, research pack, implementation history or author rationale: the product or business name is identifiable; an unfamiliar visitor can identify the category; the copy explains what it does; the intended customer is identifiable; there is a concrete reason to care; and the copy does not depend on author-only context. Explain specialised terms when readers need them to interpret or act. Creative or aspirational headlines remain acceptable when surrounding content grounds them; do not require a fixed headline formula. Distinguish stylistic slop from semantic slop: copy that passes stylistic checks but fails to communicate its purpose is not publication-ready.',
  },
  {
    key: 'natural_australian_english',
    label: 'Natural Australian English',
    criteria:
      'Use Australian spelling, phrasing, AUD formatting (A$), and natural cadence. Preserve proper names, genuine quotations and code syntax.',
  },
  {
    key: 'no_internal_leakage_or_defensiveness',
    label: 'No Internal Leakage or Defensiveness',
    criteria:
      'Avoid internal instructions, defensive statements about publishing the page, accidental repo or script leakage and awkward personal disclosures. Commands, file names, research artefacts and workflow labels can be legitimate reader-facing content on technical pages.',
  },
  {
    key: 'no_ai_writing_tells',
    label: 'No Formulaic AI Writing',
    criteria:
      'Avoid em-dash connectors, cliché "not X, but Y" reveals, forced triads and stock filler. Assess prose in context. Headings, labelled navigation and table cells can be short fragments.',
  },
  {
    key: 'faq_genuine_value',
    label: 'Genuine, Non-Repetitive FAQs',
    criteria:
      'FAQs answer real reader questions and enable a decision, clarify a necessary detail or provide a direct answer useful in its own right. Shared terminology and necessary repetition of commercial or technical facts are expected. Block copied answers that add no value. Score 5 when the page legitimately omits FAQs.',
  },
  {
    key: 'evidence_and_honesty',
    label: 'Evidence, Honesty & Legal Accuracy',
    criteria:
      'Claims match their evidence and limitations. Look for contradictions, fabricated or unsourced credentials, unmeasured losses presented as measured and unjustified guarantees. Judge the evidence actually present. Plain legal, safety and scope boundaries are appropriate.',
  },
  {
    key: 'seo_aeo_geo_quality',
    label: 'SEO, AEO & GEO Quality',
    criteria:
      'Titles and descriptions match the page intent, headings help readers scan, answers are direct and relevant structured data agrees with the visible page. Account for the route purpose, including deliberately noindexed or transactional routes and machine-readable documents.',
  },
];

const dimensions = RUBRIC_DIMENSIONS.map((dimension) => dimension.key);

export const REVIEW_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['passed', 'scores', 'blocking_issues', 'suggested_fixes', 'summary'],
  properties: {
    passed: { type: 'boolean' },
    scores: {
      type: 'object',
      additionalProperties: false,
      required: dimensions,
      properties: Object.fromEntries(dimensions.map((key) => [key, { type: 'integer', minimum: 1, maximum: 5 }])),
    },
    blocking_issues: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['dimension', 'quote', 'reason', 'fix'],
        properties: {
          dimension: { type: 'string', enum: dimensions },
          quote: { type: 'string' },
          reason: { type: 'string' },
          fix: { type: 'string' },
        },
      },
    },
    suggested_fixes: {
      type: 'array',
      items: { type: 'string' },
    },
    summary: { type: 'string' },
  },
};

export function readRubricThresholds(thresholds = {}) {
  const minScore = thresholds.minScore ?? MIN_SCORE;
  const minAvg = thresholds.minAvg ?? MIN_AVERAGE;
  if (!Number.isInteger(minScore) || minScore < MIN_SCORE || minScore > 5) {
    throw new Error(`Minimum rubric dimension score must be an integer from ${MIN_SCORE} to 5.`);
  }
  if (!Number.isFinite(minAvg) || minAvg < MIN_AVERAGE || minAvg > 5) {
    throw new Error(`Minimum rubric average must be a number from ${MIN_AVERAGE} to 5.`);
  }
  return { minScore, minAvg };
}

function isRecord(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function selectReviewOutput(record) {
  return Object.fromEntries(REVIEW_OUTPUT_SCHEMA.required.map((key) => [key, record?.[key]]));
}

export function validateReviewOutput(result) {
  if (!isRecord(result) || Object.keys(result).length !== REVIEW_OUTPUT_SCHEMA.required.length) {
    throw new Error('Invalid review output fields.');
  }
  if (typeof result.passed !== 'boolean' || !isText(result.summary)) {
    throw new Error('Review requires a Boolean verdict and a non-empty summary.');
  }
  if (!isRecord(result.scores) || Object.keys(result.scores).length !== dimensions.length ||
      !dimensions.every((key) => Number.isInteger(result.scores[key]) && result.scores[key] >= 1 && result.scores[key] <= 5)) {
    throw new Error('Review requires one integer score from 1 to 5 for each rubric dimension.');
  }
  if (!Array.isArray(result.blocking_issues) || !result.blocking_issues.every((issue) =>
    isRecord(issue) && Object.keys(issue).length === 4 &&
    dimensions.includes(issue.dimension) && isText(issue.quote) && isText(issue.reason) && isText(issue.fix))) {
    throw new Error('Each blocking issue requires a valid dimension, quote, reason and fix.');
  }
  if (!Array.isArray(result.suggested_fixes) || !result.suggested_fixes.every(isText)) {
    throw new Error('Review requires an array of suggested fixes.');
  }
}

export function evaluateRubricResult(result, thresholds = {}) {
  const { minScore, minAvg } = readRubricThresholds(thresholds);
  validateReviewOutput(result);
  const values = dimensions.map((dimension) => result.scores[dimension]);
  const lowest = Math.min(...values);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const blocking = result.blocking_issues;
  const passed = result.passed && lowest >= minScore && avg >= minAvg && blocking.length === 0;
  return { passed, lowest, avg: Number(avg.toFixed(2)), blocking };
}
