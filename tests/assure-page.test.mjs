import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/assure.astro', import.meta.url), 'utf8');

test('Assure page carries CollectionPage, Service and FAQPage schema', () => {
  for (const type of ["'@type': 'CollectionPage'", "'@type': 'Service'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes("name: 'Axion Assure Launch-Readiness Pass'"));
  assert.ok(page.includes("price: '990'"));
  assert.ok(page.includes('jsonLd={jsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(page.includes("name: 'Axion Assure', href: '/assure'"));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Assure catalogue surfaces ADM Check and routes OSS tools to their own pages', () => {
  const site = readFileSync(new URL('../src/data/site.ts', import.meta.url), 'utf8');
  // ADM Check (A$149) is in the product cards, the ItemList schema and the Assure nav.
  assert.ok(page.includes("name: 'ADM Check'"));
  assert.ok(page.includes("href: '/adm-check'"));
  assert.ok(page.includes('A$149 ex GST'));
  assert.ok(page.includes("name: 'ADM Check', url: `${site.url}/adm-check`"));
  assert.ok(site.includes("label: 'ADM Check'"));
  assert.ok(site.includes("href: '/adm-check'"));
  assert.ok(site.includes("'/adm-check'"));
  // Bundlebound and QuarantineCheck route to their axion-website pages, not straight to GitHub.
  assert.ok(page.includes("href: '/bundlebound'"));
  assert.ok(page.includes("href: '/quarantine-check'"));
  assert.ok(!page.includes('github.com/Axion-AU/bundlebound'));
  assert.ok(!page.includes('github.com/Axion-AU/quarantinecheck'));
  assert.ok(site.includes("'/bundlebound'"));
  assert.ok(site.includes("'/quarantine-check'"));
});

test('Assure page carries no decorative label above a heading', () => {
  assert.ok(!page.includes('slot="meta"'));
  assert.ok(!page.includes('label-mono'));
});

test('Assure FAQ answers stay grounded in the published products, fees and limits', () => {
  assert.ok(page.includes('SlopCheck'));
  assert.ok(page.includes('Tender Check'));
  assert.ok(page.includes('Bundlebound'));
  assert.ok(page.includes('QuarantineCheck'));
  assert.ok(page.includes('A$990'));
  assert.ok(page.includes('A$490'));
  assert.ok(page.includes('A$79'));
  assert.ok(page.includes('ex GST') || page.includes('excluding GST'));
  assert.ok(page.includes('id="assure-faq-heading"'));
});
