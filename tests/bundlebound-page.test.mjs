import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';

const sourcePath = new URL('../src/pages/bundlebound.astro', import.meta.url);
const htmlPath = new URL('../dist/client/bundlebound.html', import.meta.url);

const requiredEvidence = [
  '870/883 (98.53%)',
  '0.571',
  '0/176',
  '0/124',
  '77a2da9c9f161764e8d86feb203803bbd7f53afc',
  'A$490',
];

test('Bundlebound source retains unbranded search intent and verified benchmark evidence', async () => {
  const source = await readFile(sourcePath, 'utf8');
  assert.match(source, /const title = 'Verify AI report claims against source documents';/);
  for (const evidence of requiredEvidence) {
    assert.ok(source.includes(evidence), `missing verified evidence: ${evidence}`);
  }
  assert.equal((source.match(/question:\s*'/g) ?? []).length, 5);
  for (const type of ['SoftwareApplication', 'FAQPage', 'Service']) {
    assert.ok(source.includes(`'@type': '${type}'`), `missing ${type} schema`);
  }
  assert.ok(!source.includes("'@type': 'BreadcrumbList'"));
});

test('built Bundlebound page has the expected title, benchmark numbers and JSON-LD types', async (t) => {
  try {
    await access(htmlPath);
  } catch {
    t.skip('dist/client/bundlebound.html not built yet');
    return;
  }

  const html = await readFile(htmlPath, 'utf8');
  assert.match(html, /<title>Verify AI report claims against source documents \| Axion<\/title>/);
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
});
