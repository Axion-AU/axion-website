import assert from 'node:assert/strict';
import test from 'node:test';
import { htmlToText } from '../packages/editorial-gate/src/extract.mjs';
import { auditEditorialText } from '../scripts/check-editorial-quality.mjs';

test('Editorial quality gate flags internal pipeline leakage, conflation, loss claims, AI-vs-engineering split, and slop', () => {
  const badSamples = [
    ['v2.1 baseline vs v3 rebuild', 'writing-post', 'internal-version-tag'],
    ['Release v0.3.0 abstained on all mapped claims', 'public-copy', 'internal-version-tag'],
    ['Benchmark sources: docs/ENGINEERING_REPORT.md', 'public-copy', 'internal-repo-ref'],
    ['Checked with verify.py at commit 300873a', 'writing-post', 'internal-script-name'],
    ['Reused four client logos from prospects', 'writing-post', 'prospect-client-conflation'],
    ['This defect led to lost customers every week', 'writing-post', 'unmeasured-loss-claim'],
    ['Blind AI prompting vs software engineering', 'writing-post', 'ai-vs-engineering-split'],
    ['Decisions made by Ethan Cornwill in this build', 'writing-post', 'individual-attribution'],
    ['Summary answer: a crisp layout', 'writing-post', 'internal-summary-callout'],
    ['Connected with\u2014an em dash', 'writing-post', 'em-dash-connector'],
    ['Emergencies at 1 am demand clarity', 'writing-post', 'invented-drama'],
    ['Seamless digital transformation for tradies', 'writing-post', 'ai-slop-filler'],
    ['Grade A Plumber Fitzroy 0419 000 000', 'public-snapshot', 'prospect-identifier-leak'],
  ];

  for (const [sample, scope, expectedRule] of badSamples) {
    const findings = auditEditorialText(sample, { file: 'synthetic-test.ts', scope });
    assert.ok(
      findings.some((f) => f.rule === expectedRule),
      `Expected rule "${expectedRule}" to flag sample: ${sample}. Got: ${JSON.stringify(findings)}`,
    );
  }
});

test('Editorial quality gate accepts customer-centred prose with verified metrics and explicit scope limits', () => {
  const cleanProse =
    'Across ten single-page demonstrations for prospective Melbourne trade businesses, token checks confirmed 6.53:1 to 8.67:1 minimum contrast and zero horizontal overflow at 320px width. Live search rankings and customer conversion rates were not measured.';
  const findings = auditEditorialText(cleanProse, { file: 'what-makes-an-effective-small-business-website.ts', scope: 'writing-post' });
  assert.deepEqual(findings, []);
});

test('htmlToText strips aria-hidden elements and avoids inserting spaces around inline tags', () => {
  const html =
    '<h1>Build <span>reliable software<span>.</span></span></h1><div aria-hidden="true"><label>Leave this field empty</label></div><p>Contact <a href="mailto:hi@example.com">us</a>, please.</p>';
  const text = htmlToText(html);
  assert.equal(text, 'Build reliable software. Contact us, please.');
});
