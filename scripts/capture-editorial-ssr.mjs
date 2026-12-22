#!/usr/bin/env node
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unstable_dev } from 'wrangler';
import { parse } from 'parse5';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const serverDir = resolve(root, 'dist/server');
const entry = resolve(serverDir, 'entry.mjs');
const config = resolve(serverDir, 'wrangler.json');
const output = resolve(root, '.astro/editorial-ssr/newsletter/confirm.html');
const homeAsset = resolve(root, 'dist/client/index.html');

function findIslandHref(node) {
  const href = node.attrs?.find((attribute) => attribute.name === 'href')?.value;
  if (href && new URL(href, 'https://local.invalid').pathname === '/_server-islands/LatestWritingCards') {
    return href;
  }
  for (const child of node.childNodes ?? []) {
    const found = findIslandHref(child);
    if (found) return found;
  }
  return undefined;
}

async function main() {
  await readFile(entry);
  await readFile(config);

  let worker;
  try {
    worker = await unstable_dev(entry, {
      config,
      local: true,
      ip: '127.0.0.1',
      port: 0,
      persist: false,
      logLevel: 'error',
    });
    const response = await worker.fetch('/newsletter/confirm');
    const html = await response.text();
    if (response.status !== 200) throw new Error(`Newsletter confirmation returned HTTP ${response.status}`);
    if (!html.includes('<form') || !html.includes('action="/api/newsletter/confirm"')) {
      throw new Error('Newsletter confirmation response did not contain the expected form.');
    }
    if (!/<input\b(?=[^>]*\bname="token")(?=[^>]*\bvalue(?:=""|(?=[\s>])))[^>]*>/i.test(html)) {
      throw new Error('The no-token request must render an empty hidden token field.');
    }
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, html, 'utf8');
    console.log(`Captured HTTP ${response.status} newsletter confirmation HTML at ${output}`);

    // The homepage must exist as an actual build asset, not an SSR capture.
    // Exercise the generated island link with its encrypted build parameters
    // rather than broadly exempting all island URLs from link verification.
    const home = await readFile(homeAsset, 'utf8');
    if (!home.includes('id="home-faq-heading"') || !home.includes('href="/writing"')) {
      throw new Error('Static homepage missing FAQ or crawlable writing link');
    }
    const href = findIslandHref(parse(home));
    if (!href) throw new Error('Static homepage missing generated latest-writing island URL');
    const islandUrl = new URL(href, 'https://local.invalid');
    const islandResponse = await worker.fetch(islandUrl.pathname + islandUrl.search);
    const islandHtml = await islandResponse.text();
    if (!islandResponse.ok || !(/href="\/writing\/|href="\/research"/.test(islandHtml))) {
      throw new Error(`Latest-writing island returned HTTP ${islandResponse.status} without cards or research fallback`);
    }
    console.log(`Verified generated latest-writing island HTTP ${islandResponse.status} from static homepage HTML`);

  } finally {
    if (worker) await worker.stop();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
