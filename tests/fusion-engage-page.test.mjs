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

test('Fusion Engage case study renders Article schema and verified governance facts without invented FAQs', () => {
  assert.ok(page.includes("'@type': 'Article'"));
  assert.ok(page.includes("entry.id === 'fusion-engage'"));
  assert.ok(!page.includes("'@type': 'FAQPage'"));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Fusion Engage copy stays grounded in the published case study', () => {
  assert.ok(mdx.includes('Fusion Party Australia'));
  assert.ok(mdx.includes('78 seeded records'));
  assert.ok(mdx.includes('Accessibility is a written requirement, not an audited result'));
  assert.ok(mdx.includes('short fingerprint of the content'));
  assert.ok(!mdx.includes('A$'));
});
