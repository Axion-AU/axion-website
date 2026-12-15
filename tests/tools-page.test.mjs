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
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(page.includes("href: '/tools'"));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
  assert.ok(page.includes('href="/slopcheck"'));
});

test('/tools FAQ answers stay grounded in the published tool cards', () => {
  assert.ok(page.includes('href="/tools/repair-or-rebuild"'));
  assert.ok(page.includes('href="/slopcheck"'));
  assert.ok(page.includes('href="/quarantine-check"'));
  assert.ok(page.includes('href="/bundlebound"'));
  assert.ok(page.includes('href="/adm-check"'));
  assert.ok(page.includes('A$79'));
  assert.ok(page.includes('id="tools-faq-heading"'));
});

test('/tools links the forecourt pilot (previously orphaned)', () => {
  assert.ok(page.includes('href="/forecourt-receipt-check"'));
  assert.ok(page.includes("name: 'Forecourt receipt check setup'"));
});
