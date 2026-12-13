import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/research/index.astro', import.meta.url), 'utf8');

test('Research index carries FAQPage schema driven by the visible faqEntries array', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage schema');
  assert.ok(page.includes('mainEntity: faqEntries.map((entry) => ({'));
  assert.ok(page.includes('`${site.url}/research`'), 'missing canonical research URL');
  assert.ok(page.includes('jsonLd={faqJsonLd}'));
  assert.ok(page.includes('id="research-faq-heading"'));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Research FAQ answers stay grounded in the facts published on the page', () => {
  assert.ok(page.includes('dataset, method and limits published alongside each report'));
  assert.ok(page.includes('twice as likely to have both CI workflows and a root test directory: 44% against 22%'));
  assert.ok(page.includes('200 new, popular public GitHub projects'));
  assert.ok(page.includes('100 most-starred active projects on GitHub'));
  assert.ok(page.includes('most required checks cannot be seen from outside'));
  assert.ok(page.includes('Subscribe to get each new study by email'));
  assert.ok(page.includes('The AI crawler census'));
  assert.ok(page.includes('13 Dec 2026'));
  assert.ok(page.includes('/research/ai-crawler-census'));
  assert.ok(!page.includes('A$'), 'no price invented for the research index');
});
