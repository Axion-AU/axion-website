import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/writing/[slug].astro', import.meta.url), 'utf8');

test('SlopCheck evidence article carries FAQPage schema scoped to its slug', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"), 'missing FAQPage');
  assert.ok(page.includes("post.slug === 'slopcheck-worked-codebase-evidence'"), 'FAQ must be slug-scoped');
  assert.ok(page.includes('[articleJsonLd, faqJsonLd]'), 'existing Article schema must be preserved alongside FAQPage');
  assert.ok(page.includes('id="slopcheck-evidence-faq-heading"'));
  // BreadcrumbList is emitted by BaseLayout from the breadcrumbs prop — not duplicated here.
  assert.ok(!page.includes('BreadcrumbList'), 'BreadcrumbList must not be duplicated in the page');
});

test('SlopCheck evidence FAQ answers stay grounded in the published article', () => {
  assert.ok(page.includes('separated into four tiers'));
  assert.ok(page.includes('424 AI-generated public repositories, 21,632,176 LOC'));
  assert.ok(page.includes('70% calibration split (861 cases) and a 30% held-out validation split (369 cases)'));
  assert.ok(page.includes('Baseline recall was 0% (0/317 calibration, 0/135 held-out)'));
  assert.ok(page.includes('calibration reached 78.23% TPR across all 14 categories and 98.80% recall across the 10 supported categories'));
  assert.ok(page.includes('held-out validation reached 78.52% TPR overall and 98.15% recall on supported categories'));
  assert.ok(page.includes('CWE-90, CWE-501, CWE-643 and CWE-611'));
  assert.ok(page.includes('baseline recall was 42.86% (6/14)'));
  assert.ok(page.includes('both splits reached 100.00% recall with 0.00% false-positive rate'));
  assert.ok(page.includes('16 paired fixtures (8 calibration, 8 held-out)'));
  assert.ok(page.includes('4 true positives, 0 false positives, 0 false negatives and 4 true negatives'));
  assert.ok(page.includes('On expressjs/express both engines reported 0 confirmed security defects'));
  assert.ok(page.includes('Free scanner capped at 250/1,500 paths and surfaced 7 confirmed plus 1 inferred findings'));
  assert.ok(page.includes('Paid engine analysed 1,206 text files and uncovered 23 confirmed defects plus 32 inferred risks'));
  assert.ok(page.includes('node scripts/eval-benchmark.mjs --mode=smoke'));
  assert.ok(page.includes('slopcheck.axionventures.com.au/methodology/'));
  assert.ok(page.includes('runtime exploitability, live infrastructure permissions and domain business logic remain out of scope'));
});
