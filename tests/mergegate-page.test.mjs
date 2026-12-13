import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/mergegate.astro', import.meta.url), 'utf8');

test('MergeGate page carries Service and FAQPage schema aligned with the engineer-reviewed audit', () => {
  for (const type of ["'@type': 'Service'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes("name: 'MergeGate Audit'"));
  assert.ok(page.includes('jsonLd={mergegateJsonLd}'));
});

test('MergeGate FAQ answers stay grounded in the published failure modes and planned pricing', () => {
  assert.ok(page.includes('merge_group'));
  assert.ok(page.includes('Zero findings means'));
  assert.ok(page.includes('export your branch rulesets and workflow YAML files'));
  assert.ok(page.includes('MIT licence'));
  assert.ok(page.includes('A$29/month ex GST'));
  assert.ok(page.includes('A$199 ex GST'));
  assert.ok(page.includes('id="mergegate-faq-heading"'));
});
