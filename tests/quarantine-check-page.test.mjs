import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';

const sourcePath = new URL('../src/pages/quarantine-check.astro', import.meta.url);
const htmlPath = new URL('../dist/client/quarantine-check.html', import.meta.url);

const requiredEvidence = [
  'same commit',
  '14 days',
  'exit 0',
  'exit 2',
  'fec0bbbd20ee45a786a16811a260cab84fd5c7f3',
  'A$29',
];

test('QuarantineCheck source retains unbranded flaky-test intent and verified evidence', async () => {
  const source = await readFile(sourcePath, 'utf8');
  assert.match(source, /const supportEnquiryUrl = '\/contact\?topic=quarantinecheck';/);
  assert.match(source, /href=\{supportEnquiryUrl\}[^>]*>Enquire about paid support/);
  assert.match(source, /href=\{supportEmailUrl\}[^>]*>Email us instead/);
  assert.match(source, /Identify flaky tests from same-commit pass and fail JUnit evidence/);

  assert.match(source, /const title = 'QuarantineCheck: Flaky Test Quarantine for CI';/);
  assert.match(source, /owner, a reason, and an expiry date/);
  for (const evidence of requiredEvidence) {
    assert.ok(source.includes(evidence), `missing verified evidence: ${evidence}`);
  }
  assert.equal((source.match(/question:\s*'/g) ?? []).length, 5);
  for (const type of ['SoftwareApplication', 'FAQPage', 'Service']) {
    assert.ok(source.includes(`'@type': '${type}'`), `missing ${type} schema`);
  }
  assert.ok(!source.includes("'@type': 'BreadcrumbList'"));
});

test('built QuarantineCheck page has expected title, evidence and JSON-LD types', async (t) => {
  try {
    await access(htmlPath);
  } catch {
    t.skip('dist/client/quarantine-check.html not built yet');
    return;
  }

  const html = await readFile(htmlPath, 'utf8');
  assert.match(html, /href="\/contact\?topic=quarantinecheck"[^>]*>Enquire about paid support/);
  assert.match(html, /href="mailto:[^"]+QuarantineCheck%20support%20enquiry"[^>]*>Email us instead/);
  assert.match(html, /<title>QuarantineCheck: Flaky Test Quarantine for CI \| Axion Ventures<\/title>/);
  for (const evidence of requiredEvidence) {
    assert.ok(html.includes(evidence), `built page missing verified evidence: ${evidence}`);
  }

  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)]
    .map((match) => JSON.parse(match[1]));
  const types = new Set(schemas.map((schema) => schema['@type']));
  for (const type of ['SoftwareApplication', 'FAQPage', 'BreadcrumbList', 'Service']) {
    assert.ok(types.has(type), `built page missing ${type} JSON-LD`);
  }
  const faq = schemas.find((schema) => schema['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 5);
  assert.doesNotMatch(html, /Axion Ventures \| Axion Ventures/);
});
