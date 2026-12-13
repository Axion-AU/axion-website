export const RUBRIC_VERSION = '1.0.0';

export const RUBRIC_DIMENSIONS = [
  {
    key: 'customer_first_clarity',
    label: 'Customer-First Clarity',
    criteria:
      'Written for prospective buyers or readers first: immediately clear what is offered, who it helps, what is included, and what to do next.',
  },
  {
    key: 'natural_australian_english',
    label: 'Natural Australian English',
    criteria:
      'Consistent Australian spelling, phrasing, AUD formatting (A$), and smooth human cadence.',
  },
  {
    key: 'no_internal_leakage_or_defensiveness',
    label: 'No Internal Leakage or Defensiveness',
    criteria:
      'Zero internal operating instructions, defensive disclaimers ("this page publishes no..."), repo paths, script names, or awkward personal disclosures.',
  },
  {
    key: 'no_ai_writing_tells',
    label: 'No Formulaic AI Writing',
    criteria:
      'Free from em-dash connectors, cliché "not X, but Y" reveals, slogan fragments, forced triads, and stock AI filler.',
  },
  {
    key: 'faq_genuine_value',
    label: 'Genuine, Non-Repetitive FAQs',
    criteria:
      'If FAQs are present, each answers a real buyer/reader question with new practical detail rather than copying page paragraphs. (Score 5 if page legitimately omits FAQs.)',
  },
  {
    key: 'evidence_and_honesty',
    label: 'Evidence, Honesty & Legal Accuracy',
    criteria:
      'Claims are grounded and honest without fabricated credentials, unmeasured losses, or contradictions; legitimate legal/scope boundaries are clear.',
  },
  {
    key: 'seo_aeo_geo_quality',
    label: 'SEO, AEO & GEO Quality',
    criteria:
      'Accurate title, meta description, heading hierarchy, scannable direct answers, and structured data alignment.',
  },
];

export const REVIEW_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['passed', 'scores', 'blocking_issues', 'suggested_fixes', 'summary'],
  properties: {
    passed: { type: 'boolean' },
    scores: {
      type: 'object',
      additionalProperties: false,
      required: RUBRIC_DIMENSIONS.map((d) => d.key),
      properties: Object.fromEntries(
        RUBRIC_DIMENSIONS.map((d) => [
          d.key,
          { type: 'integer', minimum: 1, maximum: 5 },
        ]),
      ),
    },
    blocking_issues: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['dimension', 'quote', 'reason', 'fix'],
        properties: {
          dimension: { type: 'string' },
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

/**
 * Evaluate numeric pass criteria deterministically on top of reviewer output.
 * @param {any} result
 * @param {{ minScore?: number; minAvg?: number }} [thresholds]
 */
export function evaluateRubricResult(result, thresholds = {}) {
  const minScore = thresholds.minScore ?? 4;
  const minAvg = thresholds.minAvg ?? 4.2;
  const scores = result?.scores ?? {};
  const values = RUBRIC_DIMENSIONS.map((d) => Number(scores[d.key] ?? 0));
  const lowest = Math.min(...values);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const blocking = Array.isArray(result?.blocking_issues) ? result.blocking_issues : [];
  const passed = Boolean(result?.passed) && lowest >= minScore && avg >= minAvg && blocking.length === 0;
  return { passed, lowest, avg: Number(avg.toFixed(2)), blocking };
}
