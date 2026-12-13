export const axionStudioProfile = {
  id: 'axion-studio',
  description:
    'Axion Ventures studio profile: commercial pricing and GST consistency, D11/D12/D13/D15 boundaries, SlopCheck accuracy, and plain-English service clarity.',
  currencyPrefix: 'A$',
  allowlist: [],
  extraProhibitedPatterns: [
    {
      rule: 'internal-unclaimed-route-disclaimer',
      regex: /\b(?:set out their own scope and terms|this page(?:'|’)s routes|no production changes are made without your approval)\b/i,
    },
  ],
  forbiddenClaimRules: [
    {
      id: 'assure-overclaim-signoff',
      when: /\bAxion Assure\b/i,
      regex: /\blaunch-readiness sign-off\b/i,
      message: 'Axion Assure provides a prioritised action list, not launch-readiness sign-off.',
    },
    {
      id: 'assure-overclaim-remediation',
      when: /\bAxion Assure\b/i,
      regex: /\bbounded remediation\b/i,
      message: 'Axion Assure does not include remediation in its fixed A$990 pass; follow-on fixes are quoted separately.',
    },
    {
      id: 'slopcheck-wrong-gst',
      regex: /\b(?:SlopCheck|full-tree|whole-repository)\b[^.\n]{0,120}\bA\$79\s+ex(?:cluding)?\s+GST\b/i,
      message: 'SlopCheck Full-Tree Report is A$79 incl. GST, not ex GST.',
    },
    {
      id: 'slopcheck-stale-40-files',
      when: /\bSlopCheck\b/i,
      regex: /\bsamples at most 40 files\b|\b40-file sample\b/i,
      message: 'Do not describe current SlopCheck Free as capped at 40 files (current cap is 250 public GitHub files / 500 local ZIP files).',
    },
    {
      id: 'slopcheck-stale-public-only',
      when: /\bSlopCheck\b/i,
      regex: /\breads only what you make public\b/i,
      message: 'SlopCheck Free also accepts private local ZIP archives and published web URLs.',
    },
    {
      id: 'research-stale-both-studies',
      regex: /\bBoth studies currently listed here are dated\b/i,
      message: 'Do not claim only two research studies exist when more are published.',
    },
    {
      id: 'language-breakdown-ranking-error',
      regex: /\bTypeScript and Rust are the most likely to carry both files\b/i,
      message: 'Factual error: in the 2026 census, Rust (14/50) and Go (11/50) lead for carrying both files; TypeScript is lowest (8/50).',
    },
    {
      id: 'slopcheck-pillar-math-error',
      regex: /\bone quarter of what breaks\b[^.]{0,180}\b(?:other three quarters|four|Product Simplicity)\b/i,
      message: 'Fix pillar count: SlopCheck checks four areas total (not security plus four other quarters).',
    },
  ],
};
