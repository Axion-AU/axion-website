import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const rootDir = new URL('..', import.meta.url).pathname;
const postFile = join(rootDir, 'src/data/writing/posts/what-makes-an-effective-small-business-website.ts');
const indexFile = join(rootDir, 'src/data/writing/index.ts');
const configFile = join(rootDir, 'astro.config.mjs');
const templateFile = join(rootDir, 'src/pages/writing/[slug].astro');
const headersFile = join(rootDir, 'public/_headers');

const postSource = readFileSync(postFile, 'utf8');
const indexSource = readFileSync(indexFile, 'utf8');
const configSource = readFileSync(configFile, 'utf8');
const templateSource = readFileSync(templateFile, 'utf8');
const headersSource = readFileSync(headersFile, 'utf8');

const bannedLeakage = [
  'v2.1',
  '300873a',
  'd6ab1e9',
  'verify.py',
  'ethan cornwill',
  'client logos',
  'lost customers',
  'bounced enquiries',
  'dropped calls',
  'blind ai',
  'grade a',
  'after hours plumbing',
  'artec',
  'adtec',
  'adam vitale',
  "c'n't",
  'metro landscape',
  'bgm',
  'conc-r',
  'bayside',
  'pro care',
  'localsearch',
  '253 franklin',
  '0419',
  '0405',
  '0432',
  '0421',
  '0413',
  '9355',
  '9338',
  'fitzroy',
  'balwyn',
  'coburg',
  'sunbury',
  'essendon',
  'bentleigh',
];

test('Small-business website guide is registered, legacy slug redirects with 301, and copy stays clean', () => {
  assert.ok(
    indexSource.includes('what-makes-an-effective-small-business-website'),
    'new post must be registered in src/data/writing/index.ts',
  );
  assert.ok(
    !indexSource.includes('blind-ai-prompting-vs-software-engineering-ten-site-redesign'),
    'old post import must be removed from src/data/writing/index.ts',
  );
  assert.ok(
    configSource.includes("'/writing/blind-ai-prompting-vs-software-engineering-ten-site-redesign'") &&
      configSource.includes("destination: '/writing/what-makes-an-effective-small-business-website'") &&
      configSource.includes('status: 301'),
    'astro.config.mjs must define a 301 redirect from the legacy URL',
  );
  assert.ok(!postSource.includes('\u2014') && !postSource.includes('\u2013'), 'post must not contain em or en dashes');

  const lower = postSource.toLowerCase();
  for (const term of bannedLeakage) {
    assert.ok(!lower.includes(term), `forbidden internal or prospect term found in article: ${term}`);
  }
  assert.ok(!/\bv3\b/.test(lower), 'internal v3 tag must not appear in article');
});

test('All referenced images and interactive snapshots exist cleanly under public/ with noindex protection', () => {
  const imageMatches = [...postSource.matchAll(/\/images\/writing\/tradie-redesign\/[a-z0-9-]+\.jpg/g)].map((m) => m[0]);
  const snapshotMatches = [...postSource.matchAll(/\/writing\/tradie-redesign-snapshots\/[a-z0-9-]+\.html/g)].map((m) => m[0]);

  assert.equal(new Set(imageMatches).size, 12, 'expected 12 unique desktop/mobile comparison images');
  assert.equal(new Set(snapshotMatches).size, 8, 'expected 8 unique HTML snapshots');

  for (const rel of new Set(imageMatches)) {
    const abs = join(rootDir, 'public', rel.slice(1));
    assert.ok(existsSync(abs), `missing public image: ${rel}`);
  }

  for (const rel of new Set(snapshotMatches)) {
    const abs = join(rootDir, 'public', rel.slice(1));
    assert.ok(existsSync(abs), `missing public snapshot: ${rel}`);
    const html = readFileSync(abs, 'utf8');
    const snapLower = html.toLowerCase();
    assert.ok(html.includes('noindex, nofollow'), `snapshot missing noindex meta tag: ${rel}`);
    assert.ok(!html.includes('../../sites/_shared/'), `snapshot has unrewritten relative shared path: ${rel}`);
    for (const term of bannedLeakage) {
      assert.ok(!snapLower.includes(term), `forbidden term "${term}" in snapshot: ${rel}`);
    }
    assert.ok(!/\bv3\b/.test(snapLower), `internal v3 tag in snapshot: ${rel}`);
  }

  assert.ok(existsSync(join(rootDir, 'public/writing/tradie-redesign-snapshots/_shared/foundation.css')));
  assert.ok(existsSync(join(rootDir, 'public/writing/tradie-redesign-snapshots/_shared/site.js')));
  assert.ok(
    headersSource.includes('/writing/tradie-redesign-snapshots/*') && headersSource.includes('X-Robots-Tag: noindex, nofollow'),
    'public/_headers must send X-Robots-Tag: noindex, nofollow for snapshots',
  );
});

test('Writing [slug].astro renders post.faq FAQPage JSON-LD alongside Article schema', () => {
  assert.ok(templateSource.includes('const postFaqJsonLd = post?.faq'));
  assert.ok(templateSource.includes("'@type': 'FAQPage'"));
  assert.ok(templateSource.includes('postFaqJsonLd ? [articleJsonLd, postFaqJsonLd] : articleJsonLd'));
  assert.ok(templateSource.includes('post.faq && ('));
});
