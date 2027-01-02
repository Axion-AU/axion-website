import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';

const sourcePath = new URL('../src/pages/bundlebound.astro', import.meta.url);
const htmlPath = new URL('../dist/client/bundlebound.html', import.meta.url);

const expectedTitle = 'Check AI-written report claims against your source files';
const requiredValueEvidence = [
  'Find the figures, quotations and totals that do not match your sources.',
  'write Markdown reports from source notes',
  'line, claim and reason',
  'v0.2.1',
  'https://github.com/Axion-AU/bundlebound/releases/tag/v0.2.1',
  'id="worked-example"',
  'contradicted_by_evidence',
  'quote_modified',
  'table_arithmetic',
  'Policy: PASS',
  '--sources-dir',
  'https://bundlebound.axionventures.com.au',
  'Try the free hosted assessment',
  'free hosted assessment',
  'General prose and paraphrase checks are not offered yet',
  'Hosted API and MCP access are planned and not yet available',
  'href="/slopcheck"',
  'href="/assure"',
];
const forbiddenUnreleasedClaims = [
  'v0.3',
  'v0.1.0',
  '0/176',
  '0/124',
  '0.571',
  '77a2da9c9f161764e8d86feb203803bbd7f53afc',
  'benchmark/results/',
  'docs/ENGINEERING_REPORT.md',
  '@main',
  'not publicly deployed',
  'hosted assessment is planned and not yet available',
  'research-only',
  'research only',
  'value gate',
  'value-gate',
  'SciFact',
  'pre-registered',
  'abstain',
  'stop rule',
  'failed research',
  'not on sale',
  'product mandate',
  'precision thresholds',
  'A$490',
  'A$990',
  'A$49',
];

test('Bundlebound page leads with user value and the shipped v0.2.1 release', async () => {
  const source = await readFile(sourcePath, 'utf8');
  assert.match(source, new RegExp(`const title = '${expectedTitle}';`));
  for (const evidence of requiredValueEvidence) {
    assert.ok(source.includes(evidence), `missing value or release evidence: ${evidence}`);
  }
  assert.equal((source.match(/question:\s*'/g) ?? []).length, 5);
  for (const type of ['SoftwareApplication', 'FAQPage']) {
    assert.ok(source.includes(`'@type': '${type}'`), `missing ${type} schema`);
  }
  assert.ok(!source.includes("'@type': 'Service'"), 'paid service schema should stay off the page while the value gate is open');
  assert.ok(!source.includes("'@type': 'BreadcrumbList'"));
});

test('Bundlebound page omits unreleased benchmark claims, commit SHAs, internal paths and paid CTAs', async () => {
  const source = await readFile(sourcePath, 'utf8');
  for (const forbidden of forbiddenUnreleasedClaims) {
    assert.ok(!source.includes(forbidden), `forbidden unreleased claim or paid CTA: ${forbidden}`);
  }
  assert.ok(!/\b(?=[0-9a-f]{7,40}\b)(?=[0-9a-f]*[a-f])(?=[0-9a-f]*[0-9])[0-9a-f]{7,40}\b/.test(source), 'page must not publish a commit hash');
});

test('built Bundlebound page has the expected title, schemas and user-value evidence', async (t) => {
  try {
    await access(htmlPath);
  } catch {
    t.skip('dist/client/bundlebound.html not built yet');
    return;
  }

  const html = await readFile(htmlPath, 'utf8');
  assert.match(html, new RegExp(`<title>${expectedTitle} \\| Axion</title>`));
  for (const evidence of requiredValueEvidence) {
    assert.ok(html.includes(evidence), `built page missing value or release evidence: ${evidence}`);
  }
  for (const forbidden of forbiddenUnreleasedClaims.filter((item) => !item.startsWith('A$'))) {
    assert.ok(!html.includes(forbidden), `built page contains forbidden unreleased claim or paid CTA: ${forbidden}`);
  }

  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)]
    .map((match) => JSON.parse(match[1]));
  const types = new Set(schemas.map((schema) => schema['@type']));
  for (const type of ['SoftwareApplication', 'FAQPage', 'BreadcrumbList']) {
    assert.ok(types.has(type), `built page missing ${type} JSON-LD`);
  }
  assert.ok(!types.has('Service'), 'built page should not carry a paid Service offer while the value gate is open');
  const faq = schemas.find((schema) => schema['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 5);
});
