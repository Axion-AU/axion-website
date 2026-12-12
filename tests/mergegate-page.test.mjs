import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/mergegate.astro', import.meta.url), 'utf8');

test('MergeGate page carries SoftwareApplication and FAQPage schema', () => {
  for (const type of ["'@type': 'SoftwareApplication'", "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(type), `missing ${type}`);
  }
  assert.ok(page.includes("name: 'MergeGate Audit'"));
  assert.ok(page.includes('jsonLd={mergegateJsonLd}'));
});

test('MergeGate FAQ answers stay grounded in the published failure modes and launch pricing', () => {
  assert.ok(page.includes('GitHub matches required checks by name'));
  assert.ok(page.includes('merge_group trigger'));
  assert.ok(page.includes('uses if: always()'));
  assert.ok(page.includes('correctly configured repository returns no findings'));
  assert.ok(page.includes('export your rulesets and workflow files'));
  assert.ok(page.includes('Paid plans are still in development'));
  assert.ok(page.includes('A$29/month per organisation'));
  assert.ok(page.includes('engineer-reviewed audit at A$199'));
  assert.ok(page.includes('id="mergegate-faq-heading"'));
});
