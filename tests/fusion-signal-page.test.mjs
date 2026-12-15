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

test('Fusion Signal case study renders Article schema and verified worker facts without invented FAQs', () => {
  assert.ok(page.includes("'@type': 'Article'"));
  assert.ok(page.includes("entry.data.diagram === 'signal'"));
  assert.ok(!page.includes("'@type': 'FAQPage'"));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Fusion Signal copy stays grounded in the published case study', () => {
  assert.ok(mdx.includes('Fusion Party Australia'));
  assert.ok(mdx.includes('43 migrations'));
  assert.ok(mdx.includes('Cloudflare Worker'));
  assert.ok(mdx.includes('D1'));
  assert.ok(mdx.includes('quarantined for an operator'));
  assert.ok(mdx.includes('Automated mention polling has been retired'));
  assert.ok(!mdx.includes('A$'));
});
