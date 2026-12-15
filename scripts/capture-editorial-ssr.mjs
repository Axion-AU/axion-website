#!/usr/bin/env node
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unstable_dev } from 'wrangler';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const serverDir = resolve(root, 'dist/server');
const entry = resolve(serverDir, 'entry.mjs');
const config = resolve(serverDir, 'wrangler.json');
const output = resolve(root, '.astro/editorial-ssr/newsletter/confirm.html');
// The homepage is SSR (live latest-writing section), so its HTML is captured
// the same way and fed to the built-site gate via additionalHtml.
const homeOutput = resolve(root, '.astro/editorial-ssr/index.html');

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

    const homeResponse = await worker.fetch('/');
    const homeHtml = await homeResponse.text();
    if (homeResponse.status !== 200) throw new Error(`Homepage returned HTTP ${homeResponse.status}`);
    if (!homeHtml.includes('id="home-faq-heading"')) {
      throw new Error('Homepage response did not contain the expected FAQ section.');
    }
    await mkdir(dirname(homeOutput), { recursive: true });
    await writeFile(homeOutput, homeHtml, 'utf8');
    console.log(`Captured HTTP ${homeResponse.status} homepage HTML at ${homeOutput}`);
  } finally {
    if (worker) await worker.stop();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
