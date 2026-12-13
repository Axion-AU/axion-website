import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/tools/index.astro', import.meta.url), 'utf8');

test('/tools carries CollectionPage and FAQPage schema from one faqEntries array', () => {
  for (const type of ["'@type': 'CollectionPage'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes('jsonLd={toolsJsonLd}'));
  assert.ok(page.includes('const toolsJsonLd = [collectionSchema, faqSchema]'));
  assert.ok(page.includes('mainEntity: faqEntries.map'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(page.includes("{ name: 'Decision Tools', href: '/tools' }"));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
  // Existing collection hasPart entries are preserved.
  assert.ok(page.includes("name: 'SlopCheck free code quality scan'"));
  assert.ok(page.includes('href="/slopcheck"'));
});

test('/tools FAQ answers stay grounded in the published tool cards', () => {
  assert.ok(page.includes('without sending report documents to an external AI service'));
  assert.ok(page.includes('Answer six questions about user impact'));
  assert.ok(page.includes('action plan you can copy for your coding agent'));
  assert.ok(page.includes('public GitHub repository, a private local ZIP archive or a live web URL'));
  assert.ok(page.includes('optional A$79 full-tree report'));
  assert.ok(page.includes('same-commit pass+fail evidence from your JUnit XML'));
  assert.ok(page.includes('owned, expiring manifest entry'));
  assert.ok(page.includes('no test data leaves CI'));
  assert.ok(page.includes('deterministic citation, numeric and table verification'));
  assert.ok(page.includes('explicit abstentions and fail-closed CI policy'));
  assert.ok(page.includes('supported-claim coverage limit'));
  assert.ok(page.includes('scans your current privacy policy text locally in your browser'));
  assert.ok(page.includes('APP 1.8(a)–(c) and APP 1.9 gaps'));
  assert.ok(page.includes('Markdown brief for legal counsel'));
  assert.ok(page.includes('id="tools-faq-heading"'));
});

test('/tools links the forecourt pilot (previously orphaned)', () => {
  assert.ok(page.includes('href="/forecourt-receipt-check"'));
  assert.ok(page.includes("name: 'Forecourt receipt check setup'"));
});
