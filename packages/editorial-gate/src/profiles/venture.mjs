export const ventureProfile = {
  id: 'venture',
  description:
    'Reusable editorial profile for Axion Ventures products: honest development stage, no invented users or revenue, required regulatory notices, and customer-first clarity.',
  currencyPrefix: 'A$',
  allowlist: [],
  extraProhibitedPatterns: [
    {
      rule: 'venture-internal-status-label',
      regex: /\b(?:no users or revenue claimed|no enrolment or general availability|this slice does not call|reads scoped to the session)\b/i,
    },
    {
      rule: 'venture-invented-traction',
      regex: /\b(?:trusted by thousands|10,000\+ users|market-leading|industry-leading)\b/i,
    },
  ],
  forbiddenClaimRules: [],
};
