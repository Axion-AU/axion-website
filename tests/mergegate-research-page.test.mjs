import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(
  new URL('../src/pages/research/mergegate-merge-protections.astro', import.meta.url),
  'utf8',
);

test('Merge-gate research page carries FAQPage schema alongside Article and Dataset', () => {
  for (const type of ["'@type': 'Article'", "'@type': 'Dataset'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes('mainEntity: faqEntries.map((entry) => ({'));
  assert.ok(page.includes("'/research/mergegate-merge-protections'"));
  // BaseLayout emits BreadcrumbList from the breadcrumbs prop — do not duplicate it here.
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Merge-gate research FAQ answers stay grounded in the published census, method and limits', () => {
  assert.ok(page.includes('100 most-starred active GitHub repositories'));
  assert.ok(page.includes('1,605 workflow files in total, 578 of which run on pull requests'));
  assert.ok(page.includes('50 (65%) had at least one pull-request workflow filtered by changed paths'));
  assert.ok(page.includes('46 (60%) had a job that only runs when a condition is met'));
  assert.ok(page.includes('42 (55%) had a summary job that is skipped when a job it waits on fails'));
  assert.ok(page.includes('only 1 of the 77 had a summary job that always runs'));
  assert.ok(page.includes('flagged 33 of those 91 checks (36%)'));
  assert.ok(page.includes('91 required checks we could test against the workflow files'));
  assert.ok(page.includes('only 27 of the 100 projects'));
  assert.ok(page.includes('not proof of a broken gate'));
  assert.ok(page.includes('95% confidence interval of about 54% to 75%'));
  assert.ok(page.includes('not to rank or shame individual maintainers'));
  assert.ok(page.includes('id="mergegate-research-faq-heading"'));
});
