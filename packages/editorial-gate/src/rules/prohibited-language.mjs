/**
 * Deterministic prohibited-language checks covering:
 *  - Internal operating rules & defensive disclaimers disguised as public copy
 *  - Awkward personal disclosures
 *  - Internal pipeline, script, commit-hash, and version-tag leakage
 *  - Formulaic AI writing tells (em dashes, cliché reveals, stock filler)
 *  - Prospect/client conflation & unmeasured loss claims
 */

export const PROHIBITED_GROUPS = {
  internalMetaDisclaimer: [
    { rule: 'internal-meta-disclaimer', regex: /\bthis page publishes no\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bpublishes no specific price\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bthis policy states the commitments\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bno price(?: or general availability)? is published\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bno availability or price for\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\btreat the absence of\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bunproven remains unclaimed\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bunmeasured remains unclaimed\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bthe (?:article|ten faults|checklist) above in brief\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bthe page states\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bstatus disclosure:/i },
    { rule: 'internal-meta-disclaimer', regex: /\bconcept only \(not live\)/i },
    { rule: 'internal-meta-disclaimer', regex: /\bwhere a claim is ours alone\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bexisting customer obligations take priority\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bprior professional experience, not an axion venture\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bnot an axion venture and was not an axion client\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bnot an independent commercial reference\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\brelated[- ]party\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\b(?:published|public) repository (?:states|describes)\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bsource arrays\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bcannot see what it did not read\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bwhat this page does not publish\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bdoes not publish selection criteria on this page\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bcontact route is an enquiry, not sign-up\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bthat distinction is written down\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\btreat the figures as a picture of this sample\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bnot to rank or shame\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bthis page adds no new (?:repositories|projects)\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\banalysis script'?s label\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\brisk exceeds our capacity\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bfictional sample data\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bi(?:'m| am) not including receipt data in this enquiry\b/i },
    { rule: 'internal-meta-disclaimer', regex: /\bi understand this is a technical systems audit for our lawyer to review\b/i },
  ],

  awkwardPersonalDisclosure: [
    { rule: 'awkward-personal-disclosure', regex: /\bhis father,\s*an occasional collaborator\b/i },
    { rule: 'awkward-personal-disclosure', regex: /\bwhat a personal github account looks like\b/i },
    { rule: 'awkward-personal-disclosure', regex: /\bjuggling coursework and part-time jobs\b/i },
    { rule: 'awkward-personal-disclosure', regex: /\ba fully remote university team\b/i },
  ],

  internalPipelineLeakage: [
    { rule: 'internal-version-tag', regex: /\bv2\.1\b/i },
    { rule: 'internal-version-tag', regex: /\bv3(?:\.\d+)?\b/i },
    { rule: 'internal-version-tag', regex: /\bv0\.1\.0 unreleased\b/i },
    { rule: 'internal-version-tag', regex: /\bv0\.3\.0 snapshot\b/i },
    { rule: 'internal-version-tag', regex: /\bv0\.4\.0 reproduction\b/i },
    { rule: 'internal-version-tag', regex: /\bv0\.[3-9](?:\.\d+)?\b/i },
    { rule: 'internal-script-name', regex: /\bverify\.py\b/i },
    { rule: 'internal-script-name', regex: /\bbuild_(?:v21|batch2)/i },
    { rule: 'internal-script-name', regex: /\bscripts\/eval-benchmark\.mjs\b/i },
    { rule: 'internal-script-name', regex: /\bdemo\.sh\b/i },
    { rule: 'internal-script-name', regex: /python3\s+-m\s+unittest/i },
    { rule: 'internal-commit-hash', regex: /\b(?:300873a|d6ab1e9|fec0bbb)\b/i },
    { rule: 'internal-repo-ref', regex: /\btradie-spec-demos\b/i },
    { rule: 'internal-repo-ref', regex: /\bdocs\/ENGINEERING_REPORT\.md\b/i },
    { rule: 'internal-repo-ref', regex: /\bbenchmark\/results\//i },
    { rule: 'internal-repo-ref', regex: /\bsrc\/engine\/scanners\//i },
    { rule: 'internal-repo-ref', regex: /\bgitignored cache\b/i },
    { rule: 'internal-repo-ref', regex: /\bdeprecated --private flag\b/i },
    { rule: 'internal-batch-label', regex: /\bbatch [12]\b/i },
    { rule: 'internal-diff-label', regex: /\bbefore \(v2/i },
    { rule: 'internal-diff-label', regex: /\bafter \(v3/i },
    { rule: 'internal-comparison-label', regex: /case-study comparison/i },
    { rule: 'internal-viewport-label', regex: /\b960x675 desktop\b/i },
    { rule: 'internal-viewport-label', regex: /\b390x844 mobile\b/i },
    { rule: 'internal-summary-callout', regex: /\bsummary answer\b/i },
    { rule: 'internal-leakage-term', regex: /\bspec demos?\b/i },
    { rule: 'internal-leakage-term', regex: /\blocalsearch\b/i },
    { rule: 'internal-taxonomy-leak', regex: /\btier b (?:finding|flagged-check)\b/i },
    { rule: 'internal-taxonomy-leak', regex: /\bflagged-check codes\b/i },
  ],

  claimAndConflation: [
    { rule: 'prospect-client-conflation', regex: /\bclient logos?\b/i },
    { rule: 'unmeasured-loss-claim', regex: /\b(?:lost customers|losing customers)\b/i },
    { rule: 'unmeasured-loss-claim', regex: /\bquietly dropping phone calls\b/i },
    { rule: 'unmeasured-loss-claim', regex: /\bbouncing (?:customer )?enquiries\b/i },
    { rule: 'unmeasured-loss-claim', regex: /\bsending tap-to-call leads nowhere\b/i },
    { rule: 'unmeasured-loss-claim', regex: /\b(?:dropped calls|lost leads)\b/i },
    { rule: 'ai-vs-engineering-split', regex: /\bblind ai\b/i },
    { rule: 'unverified-individual-attribution', regex: /\bhuman decisions \(/i },
    { rule: 'invented-drama', regex: /\b[12]\s?am\b/i },
  ],

  aiTells: [
    { rule: 'ai-slop-filler', regex: /\bdigital transformation\b/i },
    { rule: 'ai-slop-filler', regex: /\bseamless(?:ly)?\b/i },
    { rule: 'ai-slop-filler', regex: /\bgame-changer\b/i },
    { rule: 'ai-slop-filler', regex: /\bdelve(?:s|d|ing)? into\b/i },
    { rule: 'ai-slop-filler', regex: /\brich tapestry\b/i },
    { rule: 'ai-slop-filler', regex: /\bbespoke digital solution\b/i },
    { rule: 'ai-slop-filler', regex: /\bfrictionless\b/i },
    { rule: 'ai-slop-filler', regex: /\bwithout friction\b/i },
    { rule: 'ai-slop-filler', regex: /\bunlock the power of\b/i },
    { rule: 'ai-slop-filler', regex: /\bin today'?s fast-paced\b/i },
    { rule: 'ai-formulaic-slogan', regex: /\bget the research, not the sales pitch\b/i },
    { rule: 'ai-formulaic-slogan', regex: /\bproof, not promises\b/i },
    { rule: 'ai-formulaic-slogan', regex: /\bbring us something difficult\b/i },
    { rule: 'ai-formulaic-slogan', regex: /\bwhether you need\b[^.?!]{5,120}\bor\b/i },
    { rule: 'ai-formulaic-slogan', regex: /\bbuild what makes systems hold together\b/i },
    { rule: 'ai-formulaic-slogan', regex: /\bknow what you are standing on\b/i },
    { rule: 'ai-formulaic-slogan', regex: /\bdo less\.\s*do it better\b/i },
    { rule: 'ai-formulaic-slogan', regex: /\ba demo is not a product\b/i },
    { rule: 'ai-formulaic-slogan', regex: /\bevidence in\.\s*a defensible gate out\b/i },
    { rule: 'ai-formulaic-slogan', regex: /\bno sales sequences\b/i },
    { rule: 'ai-formulaic-slogan', regex: /\bno launch announcements(?:,| and) no thought leadership\b/i },
    { rule: 'ai-formulaic-slogan', regex: /\bthe trend is the finding, not the number\b/i },
    { rule: 'ai-formulaic-slogan', regex: /\bprevalence is not proof\b/i },
  ],
};

export const PROSPECT_IDENTIFIERS = [
  /\bgrade a\b/i,
  /\bafter hours plumbing\b/i,
  /\bartec\b/i,
  /\badtec\b/i,
  /\badam vitale\b/i,
  /c'n't/i,
  /\bcnt\b/i,
  /\bmetro landscape\b/i,
  /\bbgm\b/i,
  /\bconc-r\b/i,
  /\bbayside\b/i,
  /\bpro[- ]care\b/i,
  /\b253 franklin\b/i,
  /\b0419\b/,
  /\b0405\b/,
  /\b0432\b/,
  /\b0421\b/,
  /\b0413\b/,
  /\b9355\b/,
  /\b9338\b/,
  /\bfitzroy\b/i,
  /\bbalwyn\b/i,
  /\bcoburg\b/i,
  /\bsunbury\b/i,
  /\bessendon\b/i,
  /\bbentleigh\b/i,
];

/**
 * Audit prose text for prohibited language, internal leakage, AI tells, and prospect leaks.
 * @param {string} text
 * @param {{
 *   file?: string;
 *   scope?: 'writing-post' | 'public-snapshot' | 'public-copy';
 *   checkEmDash?: boolean;
 *   checkProspectIdentifiers?: boolean;
 *   checkIndividualAttribution?: boolean;
 *   extraPatterns?: { rule: string; regex: RegExp }[];
 * }} [opts]
 * @returns {{ file: string; rule: string; match: string }[]}
 */
export function checkProhibitedLanguage(text, opts = {}) {
  const file = opts.file ?? 'input';
  const scope = opts.scope ?? 'public-copy';
  const findings = [];
  const input = String(text ?? '');

  // Public snapshots are deliberately preserved before/after trade site HTML; only check pipeline/claim/prospect leakage there
  const groups =
    scope === 'public-snapshot'
      ? [...PROHIBITED_GROUPS.internalPipelineLeakage, ...PROHIBITED_GROUPS.claimAndConflation]
      : [
          ...PROHIBITED_GROUPS.internalMetaDisclaimer,
          ...PROHIBITED_GROUPS.awkwardPersonalDisclosure,
          ...PROHIBITED_GROUPS.internalPipelineLeakage,
          ...PROHIBITED_GROUPS.claimAndConflation,
          ...PROHIBITED_GROUPS.aiTells,
          ...(opts.extraPatterns ?? []),
        ];

  for (const { rule, regex } of groups) {
    const m = input.match(regex);
    if (m) findings.push({ file, rule, match: m[0] });
  }

  const checkEmDash = opts.checkEmDash ?? scope !== 'public-snapshot';
  if (checkEmDash && input.includes('\u2014')) {
    findings.push({ file, rule: 'em-dash-connector', match: '\u2014' });
  }

  if (opts.checkIndividualAttribution || scope === 'writing-post') {
    const m = input.match(/\bethan cornwill\b/i);
    if (m) findings.push({ file, rule: 'individual-attribution', match: m[0] });
  }

  const checkProspects =
    opts.checkProspectIdentifiers ?? (scope === 'public-snapshot' || /small-business|tradie/i.test(file));
  if (checkProspects) {
    for (const regex of PROSPECT_IDENTIFIERS) {
      const m = input.match(regex);
      if (m) findings.push({ file, rule: 'prospect-identifier-leak', match: m[0] });
    }
  }

  return findings;
}
