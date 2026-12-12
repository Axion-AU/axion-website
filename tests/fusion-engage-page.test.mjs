import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/work/[...slug].astro', import.meta.url),
  'utf8',
);

test('Fusion Engage FAQPage schema is scoped to the fusion-engage slug only', () => {
  assert.ok(page.includes("entry.id === 'fusion-engage'"));
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('engageFaqJsonLd ? [caseStudyJsonLd, engageFaqJsonLd] : caseStudyJsonLd'));
  assert.ok(page.includes('id="fusion-engage-faq-heading"'));
  // Existing Article case-study schema is preserved for every work page.
  assert.ok(page.includes("const caseStudyJsonLd"));
  assert.ok(page.includes("'@type': 'Article'"));
});

test('Fusion Engage FAQ answers stay grounded in the published case study', () => {
  assert.ok(page.includes('participation platform for Fusion Party Australia'));
  assert.ok(page.includes('wording, the vote and the published policy are kept as separate records'));
  assert.ok(page.includes('Every version of a proposal is hashed'));
  assert.ok(page.includes('A ballot is bound to one hash'));
  assert.ok(page.includes('the system refuses substantive edits'));
  assert.ok(page.includes('National ballots are open to any verified member'));
  assert.ok(page.includes('126,000 lines of TypeScript and Astro'));
  assert.ok(page.includes('the 78 seeded records are proposals, not adopted policy'));
  assert.ok(page.includes('accessibility is a written requirement rather than an audited result'));
  // The case study publishes no price — none may be invented.
  assert.ok(!page.includes('A$'));
});
