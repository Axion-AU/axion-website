import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/slc.astro', import.meta.url), 'utf8');

test('SLC page carries Article and FAQPage schema', () => {
  for (const type of ["'@type': 'Article'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes('jsonLd={slcJsonLd}'));
  assert.ok(page.includes('const slcJsonLd = ['));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(page.includes("{ name: 'Simple, Lovable, Complete', href: '/slc' }"));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('SLC FAQ answers stay grounded in the published framework page', () => {
  assert.ok(page.includes('product framework by Jason Cohen'));
  assert.ok(page.includes('one of four decisions'));
  assert.ok(page.includes('Keep what delivers value'));
  assert.ok(page.includes('Improve what is necessary but poorly built'));
  assert.ok(page.includes('Remove what adds complexity without value'));
  assert.ok(page.includes('Defer what may matter later'));
  assert.ok(page.includes('feature count is not evidence of product maturity'));
  assert.ok(page.includes('Visual polish is not good UX'));
  assert.ok(page.includes('path from first visit to first success'));
  assert.ok(page.includes('placeholders, broken workflows and dead ends'));
  assert.ok(page.includes('authentication, payments, data integrity, recovery and deployment'));
  assert.ok(page.includes('remain release blockers'));
  assert.ok(page.includes('Claude Code, Codex, Cursor, Lovable, Bolt'));
  assert.ok(page.includes('explicit launch-readiness verdict'));
  assert.ok(page.includes('A$2,490 prototype rescue'));
  assert.ok(page.includes('id="slc-faq-heading"'));
});
