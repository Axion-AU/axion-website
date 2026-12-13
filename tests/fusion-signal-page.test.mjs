import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/work/[...slug].astro', import.meta.url),
  'utf8',
);
const mdx = readFileSync(
  new URL('../src/content/work/fusion-signal.mdx', import.meta.url),
  'utf8',
);

test('Fusion Signal FAQPage schema is scoped to the fusion-signal slug only', () => {
  assert.ok(page.includes("entry.id === 'fusion-signal'"));
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('signalFaqEntries'));
  assert.ok(page.includes("'fusion-signal-faq-heading'"));
  assert.ok(page.includes('const caseStudyJsonLd'));
  assert.ok(page.includes("'@type': 'Article'"));
});

test('Fusion Signal FAQ answers stay grounded in the published case study', () => {
  assert.ok(mdx.includes('Fusion Party Australia'));
  assert.ok(mdx.includes('43 migrations'));
  assert.ok(page.includes('Cloudflare Worker'));
  assert.ok(page.includes('Cloudflare D1'));
  assert.ok(page.includes('operator quarantine'));
  assert.ok(page.includes('automated reply monitoring is paused'));
  assert.ok(!page.includes('A$'));
});
