import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');

test('Homepage carries FAQPage schema with visible FAQ alongside WebSite schema', () => {
  assert.ok(page.includes("'@type': 'WebSite'"));
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('jsonLd={[homeJsonLd, faqJsonLd]}'));
  // Root page: no breadcrumbs prop, so BaseLayout emits no BreadcrumbList here - not duplicated.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"), 'BreadcrumbList must not be duplicated');
  assert.ok(!page.includes('breadcrumbs={['), 'root page carries no breadcrumb trail');
  assert.ok(page.includes('id="home-faq-heading"'));
});

test('Homepage FAQ answers stay grounded in the published homepage facts', () => {
  assert.ok(page.includes('Melbourne software engineering studio and assurance practice'));
  assert.ok(page.includes('On-call Forward Deployed Engineering'));
  assert.ok(page.includes('five-day AI prototype rescue sprints'));
  assert.ok(page.includes('SLC product scope reviews'));
  assert.ok(page.includes('free in-browser scan on a public GitHub repository or a private local ZIP archive'));
  assert.ok(page.includes('A$79 whole-repository report'));
  assert.ok(page.includes('proposal wording, member ballots and ratified policy are kept as separate records'));
  assert.ok(page.includes('Japanese language learning through reading, writing and speech'));
  assert.ok(page.includes('adaptive coach foundation'));
});
