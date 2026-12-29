import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  auditEditorialText,
  assertCrossModelReviewer,
  checkFaqDuplication,
  checkLlmsTxtDuplication,
  checkStructuredDataAndHtml,
  computeRouteContentHash,
  extractBuiltHtml,
  resolveProfile,
} from '../src/index.mjs';

const PKG_DIR = resolve(fileURLToPath(new URL('..', import.meta.url)));

function loadFixture(name) {
  return JSON.parse(readFileSync(join(PKG_DIR, 'fixtures/regression', name), 'utf8'));
}

const BAD_FIXTURES = [
  'about-awkward-and-defensive.json',
  'policies-meta-disclaimers.json',
  'ventures-internal-leakage.json',
  'offers-contradictions-and-jargon.json',
  'writing-and-research-slop.json',
  'small-business-leakage.json',
];

for (const fixtureFile of BAD_FIXTURES) {
  test(`Regression fixture ${fixtureFile} catches every previously published defect`, () => {
    const cases = loadFixture(fixtureFile);
    for (const item of cases) {
      const profile = resolveProfile(item.profile ?? 'axion-studio');
      let findings = [];

      if (item.type === 'faq-duplication') {
        findings = checkFaqDuplication(item.faqItems, item.nonFaqText, { file: item.file });
      } else if (item.type === 'built-html') {
        const page = extractBuiltHtml(item.html, item.file);
        findings = [
          ...checkStructuredDataAndHtml(page, { distDir: item.distDir }),
          ...checkFaqDuplication(page.faqItems, page.nonFaqText, { file: item.file }),
          ...auditEditorialText(page.visibleProseWithoutCode, {
            file: item.file,
            profile: item.profile ?? 'axion-studio',
          }),
        ];
      } else {
        findings = auditEditorialText(item.text, {
          file: item.file,
          scope: item.scope ?? 'public-copy',
          profile: item.profile ?? 'axion-studio',
          allowlist: profile.allowlist,
          jargonRules: profile.jargonRules,
          forbiddenClaimRules: profile.forbiddenClaimRules,
          extraProhibitedPatterns: profile.extraProhibitedPatterns,
        });
      }

      assert.ok(
        findings.some((f) => f.rule === item.expectedRule || f.rule.endsWith(`:${item.expectedRule}`)),
        `Case "${item.id}" expected rule "${item.expectedRule}", got: ${JSON.stringify(findings)}`,
      );
    }
  });
}

test('Clean gold samples pass across axion-studio, venture, and small-business profiles with zero findings', () => {
  const cleanCases = loadFixture('clean-gold-samples.json');
  for (const item of cleanCases) {
    const page = extractBuiltHtml(item.html, item.file);
    const findings = [
      ...checkStructuredDataAndHtml(page),
      ...checkFaqDuplication(page.faqItems, page.nonFaqText, { file: item.file }),
      ...auditEditorialText(page.visibleProseWithoutCode, {
        file: item.file,
        profile: item.profile,
      }),
    ];
    assert.deepEqual(findings, [], `Clean gold case "${item.id}" unexpectedly flagged: ${JSON.stringify(findings)}`);
  }
});

test('llms.txt duplication check flags duplicate routes or titles', () => {
  const badLlms = [
    '- [SlopCheck](https://axionventures.com.au/slopcheck): Free in-browser scan.',
    '- [SlopCheck](https://axionventures.com.au/slopcheck): A$79 whole-repo report.',
  ].join('\n');
  const findings = checkLlmsTxtDuplication(badLlms);
  assert.ok(findings.some((f) => f.rule === 'llms-duplicate-url'));
  assert.ok(findings.some((f) => f.rule === 'llms-duplicate-title'));
});

test('Independent reviewer enforces cross-model family separation', () => {
  assert.throws(() => assertCrossModelReviewer('gemini-4-neon', 'gemini-4-carbon-high'), /distinct model families/i);
  assert.throws(() => assertCrossModelReviewer('gpt-5.4-codex', 'gpt-5-mini'), /distinct model families/i);
  const res = assertCrossModelReviewer('gemini-4-neon', 'gpt-5.4-codex');
  assert.equal(res.authorFamily, 'google');
  assert.equal(res.reviewerFamily, 'openai');
});

import { RUBRIC_DIMENSIONS, RUBRIC_VERSION } from '../src/reviewer/rubric.mjs';

test('Customer-first clarity covers the four reader outcomes without changing the rubric schema', () => {
  const clarity = RUBRIC_DIMENSIONS.find((dimension) => dimension.key === 'customer_first_clarity');
  assert.ok(clarity, 'customer_first_clarity dimension must exist');
  for (const outcome of [
    /receives relevant information/i,
    /locate necessary information/i,
    /interpret it correctly/i,
    /act on it/i,
    /Zero-Context Test/i,
    /opening viewport first then full page/i,
    /product or business name is identifiable/i,
    /category/i,
    /intended customer is identifiable/i,
    /concrete reason to care/i,
    /author-only context/i,
    /stylistic slop/i,
    /semantic slop/i,
  ]) {
    assert.match(clarity.criteria, outcome);
  }
  assert.equal(RUBRIC_DIMENSIONS.length, 7);
  assert.equal(RUBRIC_VERSION, '2.2.0');
});

test('Route content hash ignores dynamic copyright year bumps but changes on copy edits', () => {
  const base = extractBuiltHtml(
    '<html><head><title>About | Axion</title><meta name="description" content="About Axion Ventures in Melbourne."></head><body><main><h1>About Axion</h1><p>Engineering studio.</p></main><footer>© 2026 Axion Ventures</footer></body></html>',
    'about.html',
  );
  const nextYear = extractBuiltHtml(
    '<html><head><title>About | Axion</title><meta name="description" content="About Axion Ventures in Melbourne."></head><body><main><h1>About Axion</h1><p>Engineering studio.</p></main><footer>© 2027 Axion Ventures</footer></body></html>',
    'about.html',
  );
  const edited = extractBuiltHtml(
    '<html><head><title>About | Axion</title><meta name="description" content="About Axion Ventures in Melbourne."></head><body><main><h1>About Axion</h1><p>Changed copy here.</p></main><footer>© 2026 Axion Ventures</footer></body></html>',
    'about.html',
  );
  assert.equal(computeRouteContentHash(base), computeRouteContentHash(nextYear));
  assert.notEqual(computeRouteContentHash(base), computeRouteContentHash(edited));
});
