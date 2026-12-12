import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/ventures/nexus.astro', import.meta.url), 'utf8');

test('Nexus page carries FAQPage schema wired through BaseLayout jsonLd', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage');
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  // BreadcrumbList is emitted by BaseLayout from the breadcrumbs prop — not duplicated here.
  assert.ok(!page.includes('BreadcrumbList'), 'BreadcrumbList must not be duplicated in the page');
});

test('Nexus FAQ answers stay grounded in the published page and venture facts', () => {
  assert.ok(page.includes('shared financial planning and saving for individuals and couples'));
  assert.ok(page.includes('piecing together individual bank accounts, spreadsheets and spending trackers'));
  assert.ok(page.includes('each person keeps agency over what they share'));
  assert.ok(page.includes('without selling user data, running ads, or profiting from household debt'));
  assert.ok(page.includes('Aligned incentives, no advertising'));
  assert.ok(page.includes('no authorisation to take deposits and offers no financial products'));
  assert.ok(page.includes('publishes no price, enrolment step or availability date'));
  assert.ok(page.includes('privacy-preserving design'));
  assert.ok(page.includes('id="nexus-faq-heading"'));
  // No price invented — the page publishes none.
  assert.ok(!page.includes('A$'), 'no price may be invented for Nexus');
});
