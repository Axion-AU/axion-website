import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/work/[...slug].astro', import.meta.url),
  'utf8',
);

test('Fusion Signal FAQPage schema is scoped to the fusion-signal slug only', () => {
  assert.ok(page.includes("entry.id === 'fusion-signal'"));
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('signalFaqJsonLd ? [caseStudyJsonLd, signalFaqJsonLd] : caseStudyJsonLd'));
  assert.ok(page.includes('id="fusion-signal-faq-heading"'));
  // Existing Article case-study schema is preserved for every work page.
  assert.ok(page.includes('const caseStudyJsonLd'));
  assert.ok(page.includes("'@type': 'Article'"));
});

test('Fusion Signal FAQ answers stay grounded in the published case study', () => {
  assert.ok(page.includes('internal content operating system for Fusion Party Australia'));
  assert.ok(page.includes('Every generated item stays a draft until an approval is recorded'));
  assert.ok(page.includes('an independent verifier that is never shown the generator'));
  assert.ok(page.includes('auto-approval is off by default'));
  assert.ok(page.includes('43 migrations, 36 application tables'));
  assert.ok(page.includes('27,000 lines of JavaScript across 124 files'));
  assert.ok(page.includes('walks the catalogue with a stride coprime to its length'));
  assert.ok(page.includes('Feed validators are saved only after every fetched item has been consumed'));
  assert.ok(page.includes('the row is quarantined for an operator rather than retried blindly'));
  assert.ok(page.includes('retry protection, not exactly-once delivery'));
  assert.ok(page.includes('tracks outcomes at one, six, twenty-four and seventy-two hours'));
  assert.ok(page.includes('automated mention polling has been retired'));
  // The case study publishes no price — none may be invented.
  assert.ok(!page.includes('A$'));
});
