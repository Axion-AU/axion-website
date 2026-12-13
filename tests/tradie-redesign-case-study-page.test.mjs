import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const rootDir = new URL('..', import.meta.url).pathname;
const postFile = join(rootDir, 'src/data/writing/posts/blind-ai-prompting-vs-software-engineering-ten-site-redesign.ts');
const indexFile = join(rootDir, 'src/data/writing/index.ts');
const templateFile = join(rootDir, 'src/pages/writing/[slug].astro');
const headersFile = join(rootDir, 'public/_headers');

const postSource = readFileSync(postFile, 'utf8');
const indexSource = readFileSync(indexFile, 'utf8');
const templateSource = readFileSync(templateFile, 'utf8');
const headersSource = readFileSync(headersFile, 'utf8');

test('Tradie redesign case study post is registered and avoids em/en dashes and prospect leaks', () => {
  assert.ok(
    indexSource.includes('blind-ai-prompting-vs-software-engineering-ten-site-redesign'),
    'post must be imported and registered in src/data/writing/index.ts',
  );
  assert.ok(!postSource.includes('\u2014') && !postSource.includes('\u2013'), 'post must not contain em or en dashes');

  const lower = postSource.toLowerCase();
  const forbidden = [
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
  for (const term of forbidden) {
    assert.ok(!lower.includes(term), `forbidden prospect identifier found: ${term}`);
  }
});

test('All referenced images and interactive snapshots exist under public/ with noindex headers', () => {
  const imageMatches = [...postSource.matchAll(/\/images\/writing\/tradie-redesign\/[a-z0-9-]+\.jpg/g)].map((m) => m[0]);
  const snapshotMatches = [...postSource.matchAll(/\/writing\/tradie-redesign-snapshots\/[a-z0-9-]+\.html/g)].map((m) => m[0]);

  assert.equal(new Set(imageMatches).size, 12, 'expected 12 unique desktop/mobile comparison images');
  assert.equal(new Set(snapshotMatches).size, 8, 'expected 8 unique Before/After HTML snapshots');

  for (const rel of new Set(imageMatches)) {
    const abs = join(rootDir, 'public', rel.slice(1));
    assert.ok(existsSync(abs), `missing public image: ${rel}`);
  }

  for (const rel of new Set(snapshotMatches)) {
    const abs = join(rootDir, 'public', rel.slice(1));
    assert.ok(existsSync(abs), `missing public snapshot: ${rel}`);
    const html = readFileSync(abs, 'utf8');
    assert.ok(html.includes('noindex, nofollow'), `snapshot missing noindex meta tag: ${rel}`);
    assert.ok(!html.includes('../../sites/_shared/'), `snapshot has unrewritten relative shared path: ${rel}`);
  }

  assert.ok(existsSync(join(rootDir, 'public/writing/tradie-redesign-snapshots/_shared/foundation.css')));
  assert.ok(existsSync(join(rootDir, 'public/writing/tradie-redesign-snapshots/_shared/site.js')));
  assert.ok(
    headersSource.includes('/writing/tradie-redesign-snapshots/*') && headersSource.includes('X-Robots-Tag: noindex, nofollow'),
    'public/_headers must send X-Robots-Tag: noindex, nofollow for snapshots',
  );
});

test('Writing [slug].astro renders post.faq FAQPage JSON-LD and keeps Article schema', () => {
  assert.ok(templateSource.includes('const postFaqJsonLd = post.faq'));
  assert.ok(templateSource.includes("'@type': 'FAQPage'"));
  assert.ok(templateSource.includes('postFaqJsonLd ? [articleJsonLd, postFaqJsonLd] : articleJsonLd'));
  assert.ok(templateSource.includes('post.faq && ('));
});
