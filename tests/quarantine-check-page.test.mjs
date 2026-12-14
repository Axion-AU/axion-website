import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';

const sourcePath = new URL('../src/pages/quarantine-check.astro', import.meta.url);
const htmlPath = new URL('../dist/client/quarantine-check.html', import.meta.url);

const requiredEvidence = [
  'same commit',
  'owner, a reason and an expiry date',
  'expiring within 14 days',
  'exit 0',
  'exit 2',
  '20 tests',
  'fec0bbb',
  'v0.1.0 unreleased',
  'A$29/month',
  'test data never leaves your CI',
];

test('QuarantineCheck source retains unbranded flaky-test intent and verified evidence', async () => {
  const source = await readFile(sourcePath, 'utf8');
  assert.match(source, /const title = 'Quarantine flaky tests with proof, an owner and an expiry';/);
  assert.match(source, /const supportEnquiryUrl = '\/contact\?topic=quarantinecheck';/);
  assert.match(source, /href=\{supportEnquiryUrl\}[^>]*>Enquire about paid support/);
  assert.match(source, /href=\{supportEmailUrl\}[^>]*>Email us instead/);
  assert.match(source, /Prove a test is flaky with same-commit pass and fail evidence/);
  for (const evidence of requiredEvidence) {
    assert.ok(source.includes(evidence), `missing verified evidence: ${evidence}`);
  }
  assert.equal((source.match(/question: '/g) ?? []).length, 5);
  for (const type of ['SoftwareApplication', 'FAQPage', 'BreadcrumbList', 'Service']) {
    assert.ok(source.includes(`'@type': '${type}'`), `missing ${type} schema`);
  }
});

test('built QuarantineCheck page has expected title, evidence and JSON-LD types', async (t) => {
  try {
    await access(htmlPath);
  } catch {
    t.skip('dist/client/quarantine-check.html not built yet (CI runs npm test before npm run build)');
    return;
  }

  const html = await readFile(htmlPath, 'utf8');
  assert.match(html, /href="\/contact\?topic=quarantinecheck"[^>]*>Enquire about paid support/);
  assert.match(html, /href="mailto:[^"]+QuarantineCheck%20support%20enquiry"[^>]*>Email us instead/);
  assert.match(html, /<title>Quarantine flaky tests with proof, an owner and an expiry \| Axion<\/title>/);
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
