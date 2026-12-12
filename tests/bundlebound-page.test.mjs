import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';

const sourcePath = new URL('../src/pages/bundlebound.astro', import.meta.url);
const htmlPath = new URL('../dist/client/bundlebound.html', import.meta.url);

const requiredBenchmarkEvidence = [
  '870/883 (98.53%)',
  '0.012s',
  '3/883',
  'recall@10 = 0.754',
  '0.571',
  '0/176',
  '14/176',
  '0/124 supported claims',
  '1.000',
  '0.575',
  '0.500',
  '8/8',
  '0.17 MiB',
  'not program generation',
  'abstained on all 296 mapped claims',
];

test('Bundlebound source retains the unbranded search intent and verified benchmark evidence', async () => {
  const source = await readFile(sourcePath, 'utf8');
  assert.match(source, /const title = 'Verify AI report claims against source documents';/);
  assert.match(source, /Deterministic citation verification for AI reports/);
  assert.match(source, /fail-closed CI gates and explicit abstentions/);
  for (const evidence of requiredBenchmarkEvidence) {
    assert.ok(source.includes(evidence), `missing verified evidence: ${evidence}`);
  }
  assert.equal((source.match(/question: '/g) ?? []).length, 5);
  for (const type of ['SoftwareApplication', 'FAQPage', 'BreadcrumbList', 'Service']) {
    assert.ok(source.includes(`'@type': '${type}'`), `missing ${type} schema`);
  }
});

test('built Bundlebound page has the expected title, benchmark numbers and JSON-LD types', async (t) => {
  try {
    await access(htmlPath);
  } catch {
    t.skip('dist/client/bundlebound.html not built yet (CI runs npm test before npm run build)');
    return;
  }

  const html = await readFile(htmlPath, 'utf8');
  assert.match(html, /<title>Verify AI report claims against source documents \| Axion Ventures<\/title>/);
  assert.match(html, /<meta name="description" content="Deterministic citation verification for AI reports:/);
  for (const evidence of requiredBenchmarkEvidence) {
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
