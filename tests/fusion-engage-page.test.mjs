import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/work/[...slug].astro', import.meta.url),
  'utf8',
);
const mdx = readFileSync(
  new URL('../src/content/work/fusion-engage.mdx', import.meta.url),
  'utf8',
);

test('Fusion Engage FAQPage schema is scoped to the fusion-engage slug only', () => {
  assert.ok(page.includes("entry.id === 'fusion-engage'"));
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes("const faqHeading = entry.id === 'fusion-signal'"));
  assert.ok(page.includes("const faqSectionId = entry.id === 'fusion-signal' ? 'fusion-signal-faq-heading' : 'fusion-engage-faq-heading'"));
  assert.ok(page.includes('const caseStudyJsonLd'));
  assert.ok(page.includes("'@type': 'Article'"));
});

test('Fusion Engage FAQ answers stay grounded in the published case study', () => {
  assert.ok(mdx.includes('Fusion Party Australia'));
  assert.ok(mdx.includes('126,000'));
  assert.ok(page.includes('78 seeded items'));
  assert.ok(page.includes('accessibility is a written requirement'));
  assert.ok(page.includes('content fingerprint'));
  assert.ok(!page.includes('A$'));
});
