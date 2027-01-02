import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/ventures/index.astro', import.meta.url), 'utf8');
const venturesData = readFileSync(new URL('../src/data/ventures.ts', import.meta.url), 'utf8');
const siteData = readFileSync(new URL('../src/data/site.ts', import.meta.url), 'utf8');
const llms = readFileSync(new URL('../public/llms.txt', import.meta.url), 'utf8');

test('/ventures carries FAQPage schema with visible FAQ alongside breadcrumbs', () => {
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('jsonLd={[portfolioJsonLd, faqJsonLd]}'));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"), 'BreadcrumbList must not be duplicated');
  assert.ok(page.includes('id="ventures-faq-heading"'));
});

test('/ventures FAQ answers stay grounded in the published page facts', () => {
  assert.ok(page.includes('Fusion Transport Score is live'));
  assert.ok(page.includes('Public Transport Victoria timetable data'));
  assert.ok(page.includes('Paused delivery concept'));
  assert.ok(!page.includes('A$'), 'no price invented on /ventures');
});

test('/ventures lists MunchRun in earlier studio work (internal-linking audit)', () => {
  assert.ok(page.includes('href="/ventures/munchrun"'));
  assert.ok(page.includes('MunchRun'));
  assert.ok(page.includes('Paused delivery concept'));
});

test('/ventures applies the approved availability labels', () => {
  assert.ok(page.includes('Products built around real needs.'));
  assert.ok(venturesData.includes("name: 'Aometry'"));
  assert.ok(venturesData.includes('An operating system for autonomous businesses.'));
  assert.ok(venturesData.includes('In development. No account is available to open.'));
  assert.ok(venturesData.includes('In development. Not available for sign-up.'));
  assert.ok(venturesData.includes('In development. Not open for sign-up.'));
  assert.ok(venturesData.includes('Paused. No public product is available.'));
  assert.ok(venturesData.includes('Live. Open Fusion Transport Score. Read the published methodology.'));
  assert.ok(!page.includes('In progress'), 'Zetto and other ventures must not be shown as in progress');
  assert.ok(!venturesData.includes('In progress'), 'Zetto and other ventures must not be shown as in progress');
});

test('/ventures links Nexus and Aometry to their live subdomain landing pages', () => {
  assert.ok(venturesData.includes("href: 'https://nexus.axionventures.com.au/'"));
  assert.ok(venturesData.includes("href: 'https://aometry.axionventures.com.au/'"));
  assert.ok(siteData.includes("href: 'https://nexus.axionventures.com.au/'"));
  assert.ok(siteData.includes("href: 'https://aometry.axionventures.com.au/'"));
  assert.ok(siteData.includes("label: 'Aometry'"));
  assert.ok(page.includes('Visit ${item.name}'));
  assert.ok(llms.includes('[Nexus](https://nexus.axionventures.com.au/)'));
  assert.ok(llms.includes('[Aometry](https://aometry.axionventures.com.au/)'));
});

test('site navigation and llms.txt mirror the approved availability labels', () => {
  assert.ok(siteData.includes('Paused Japanese language practice concept'));
  assert.ok(!siteData.includes('In-progress'));
  assert.ok(llms.includes('Zetto](https://axionventures.com.au/ventures/zetto) (paused; no public product is available)'));
  assert.ok(!llms.includes('in progress'));
});
