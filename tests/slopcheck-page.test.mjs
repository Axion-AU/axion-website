import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/slopcheck.astro', import.meta.url), 'utf8');
const services = readFileSync(new URL('../src/data/services.ts', import.meta.url), 'utf8');

test('SlopCheck page carries SoftwareApplication, Service and FAQPage schema without duplicate BreadcrumbList', () => {
  for (const type of ["'@type': 'SoftwareApplication'", "'@type': 'Service'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes('jsonLd={slopcheckJsonLd}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('SlopCheck FAQ answers stay grounded in the published tiers and static-only limit', () => {
  assert.ok(page.includes('browser'));
  assert.ok(page.includes('GitHub'));
  assert.ok(page.includes('ZIP'));
  assert.ok(page.includes('500'));
  assert.ok(page.includes('A$79'));
  assert.ok(page.includes('incl. GST'));
  assert.ok(page.includes('id="slopcheck-faq-heading"'));
});

test('SlopCheck paid section states the static-analysis limit and links the sample report and readiness checklist', () => {
  assert.ok(page.includes('Automated static analysis, not a human code review or penetration test'));
  assert.ok(page.includes('href="https://slopcheck.axionventures.com.au/sample-report/"'));
  assert.ok(page.includes('href="https://slopcheck.axionventures.com.au/guides/production-readiness/"'));
  assert.ok(!page.includes('replaces Rocket Lab'));
  assert.ok(!page.includes('replaces Butterfly'));
});

test('SlopCheck Full-Tree Report tier keeps A$79 incl. GST, the MB caps and the static-analysis limit', () => {
  const tierStart = services.indexOf("title: 'Full-Tree Report'");
  assert.ok(tierStart >= 0, 'missing Full-Tree Report tier');
  const tier = services.slice(tierStart, services.indexOf('];', tierStart));
  assert.ok(tier.includes("price: 'A$79 · incl. GST'"));
  assert.ok(tier.includes('Up to 1,500 files (8 MB) for one repository, or 10 repositories / 2,500 files (14 MB) total'));
  assert.ok(tier.includes('Automated static analysis, not a human code review or penetration test'));
});
