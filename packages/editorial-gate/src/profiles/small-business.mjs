export const smallBusinessProfile = {
  id: 'small-business',
  description:
    'Reusable editorial profile for bespoke Australian small-business and local trade websites: plain Australian English, LocalBusiness schema, E.164 phone links, and zero unverified claims or outreach leakage.',
  currencyPrefix: 'A$',
  allowlist: [],
  extraProhibitedPatterns: [
    {
      rule: 'small-business-invented-proof',
      regex: /\b(?:award-winning|5-star rated on google|australia'?s #1|best in melbourne)\b/i,
    },
  ],
  forbiddenClaimRules: [],
};
