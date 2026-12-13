import { DEFAULT_JARGON_RULES } from '../rules/jargon-guard.mjs';

export const universalProfile = {
  id: 'universal',
  description:
    'Universal editorial rules for all Axion-built sites: Australian English, no internal rule leaks or AI tells, genuine non-repetitive FAQs, and valid structured data.',
  currencyPrefix: 'A$',
  allowlist: [],
  extraProhibitedPatterns: [],
  jargonRules: DEFAULT_JARGON_RULES,
  forbiddenClaimRules: [],
  requireAbsoluteJsonLdUrls: true,
};
