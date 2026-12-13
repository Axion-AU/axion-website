import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));

const COMMON_INTERNAL_PATTERNS = [
  { rule: 'internal-version-tag', regex: /\bv2\.1\b/i },
  { rule: 'internal-version-tag', regex: /\bv3(?:\.\d+)?\b/i },
  { rule: 'internal-script-name', regex: /\bverify\.py\b/i },
  { rule: 'internal-script-name', regex: /\bbuild_(?:v21|batch2)/i },
  { rule: 'internal-commit-hash', regex: /\b(?:300873a|d6ab1e9)\b/i },
  { rule: 'internal-repo-ref', regex: /\btradie-spec-demos\b/i },
  { rule: 'internal-batch-label', regex: /\bbatch [12]\b/i },
  { rule: 'internal-diff-label', regex: /\bbefore \(v2/i },
  { rule: 'internal-diff-label', regex: /\bafter \(v3/i },
  { rule: 'internal-comparison-label', regex: /case-study comparison/i },
  { rule: 'internal-viewport-label', regex: /\b960x675 desktop\b/i },
  { rule: 'internal-viewport-label', regex: /\b390x844 mobile\b/i },
  { rule: 'internal-summary-callout', regex: /\bsummary answer\b/i },
  { rule: 'internal-leakage-term', regex: /\bspec demos?\b/i },
  { rule: 'internal-leakage-term', regex: /\blocalsearch\b/i },
];

const CLAIM_AND_CONFLATION_PATTERNS = [
  { rule: 'prospect-client-conflation', regex: /\bclient logos?\b/i },
  { rule: 'unmeasured-loss-claim', regex: /\b(?:lost customers|losing customers)\b/i },
  { rule: 'unmeasured-loss-claim', regex: /\bquietly dropping phone calls\b/i },
  { rule: 'unmeasured-loss-claim', regex: /\bbouncing (?:customer )?enquiries\b/i },
  { rule: 'unmeasured-loss-claim', regex: /\bsending tap-to-call leads nowhere\b/i },
  { rule: 'unmeasured-loss-claim', regex: /\b(?:dropped calls|lost leads)\b/i },
];

const WRITING_POST_PATTERNS = [
  { rule: 'ai-vs-engineering-split', regex: /\bblind ai\b/i },
  { rule: 'unverified-individual-attribution', regex: /\bhuman decisions \(/i },
  { rule: 'individual-attribution', regex: /\bethan cornwill\b/i },
  { rule: 'invented-drama', regex: /\b[12]\s?am\b/i },
  { rule: 'ai-slop-filler', regex: /\bdigital transformation\b/i },
  { rule: 'ai-slop-filler', regex: /\bseamless(?:ly)?\b/i },
  { rule: 'ai-slop-filler', regex: /\bgame-changer\b/i },
  { rule: 'ai-slop-filler', regex: /\bdelve into\b/i },
  { rule: 'ai-slop-filler', regex: /\brich tapestry\b/i },
  { rule: 'ai-slop-filler', regex: /\bbespoke digital solution\b/i },
];

const PROSPECT_IDENTIFIERS = [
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
 * Audit one document string against Axion's editorial and internal-boundary rules.
 * @param {string} text
 * @param {{ file?: string; scope?: 'writing-post' | 'public-snapshot' | 'public-copy' }} [opts]
 * @returns {{ file: string; rule: string; match: string }[]}
 */
export function auditEditorialText(text, opts = {}) {
  const file = opts.file ?? 'input';
  const scope = opts.scope ?? 'writing-post';
  const findings = [];

  for (const { rule, regex } of [...COMMON_INTERNAL_PATTERNS, ...CLAIM_AND_CONFLATION_PATTERNS]) {
    const m = text.match(regex);
    if (m) findings.push({ file, rule, match: m[0] });
  }

  if (scope === 'writing-post' || scope === 'public-copy') {
    for (const { rule, regex } of WRITING_POST_PATTERNS) {
      const m = text.match(regex);
      if (m) findings.push({ file, rule, match: m[0] });
    }
    if (text.includes('\u2014')) {
      findings.push({ file, rule: 'em-dash-connector', match: '\\u2014' });
    }
  }

  if (scope === 'public-snapshot' || /small-business|tradie/i.test(file) || scope === 'public-copy') {
    for (const regex of PROSPECT_IDENTIFIERS) {
      const m = text.match(regex);
      if (m) findings.push({ file, rule: 'prospect-identifier-leak', match: m[0] });
    }
  }

  return findings;
}

function walkFiles(dir, extFilter) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      results.push(...walkFiles(full, extFilter));
    } else if (full.endsWith(extFilter)) {
      results.push(full);
    }
  }
  return results.sort();
}

function runCli() {
  const postsDir = join(ROOT, 'src/data/writing/posts');
  const snapshotsDir = join(ROOT, 'public/writing');

  const postFiles = walkFiles(postsDir, '.ts');
  const snapshotFiles = statSync(snapshotsDir, { throwIfNoEntry: false }) ? walkFiles(snapshotsDir, '.html') : [];

  const allFindings = [];
  for (const file of postFiles) {
    allFindings.push(...auditEditorialText(readFileSync(file, 'utf8'), { file: relative(ROOT, file), scope: 'writing-post' }));
  }
  for (const file of snapshotFiles) {
    allFindings.push(...auditEditorialText(readFileSync(file, 'utf8'), { file: relative(ROOT, file), scope: 'public-snapshot' }));
  }

  if (allFindings.length > 0) {
    for (const f of allFindings) {
      console.error(`[FAIL] ${f.file} [${f.rule}]: ${JSON.stringify(f.match)}`);
    }
    process.exit(1);
  }

  console.log(`Editorial quality gate passed: ${postFiles.length} writing posts, ${snapshotFiles.length} public HTML snapshots checked.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli();
}
