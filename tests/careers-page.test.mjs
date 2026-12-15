import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const page = readFileSync(new URL('../src/pages/careers.astro', import.meta.url), 'utf8');
const siteData = readFileSync(new URL('../src/data/site.ts', import.meta.url), 'utf8');
const careersData = readFileSync(new URL('../src/data/careers.ts', import.meta.url), 'utf8');

test('Careers page includes required sections, Fair Work separation, and Contributors link', () => {
  assert.ok(page.includes('Careers at Axion.'));
  assert.ok(page.includes('Our philosophy and working culture.'));
  assert.ok(page.includes('Current opportunities'));
  assert.ok(page.includes('Specialist capability on clear commercial terms'));
  assert.ok(page.includes('Venture collaboration'));
  assert.ok(page.includes('Open-source and community contributions'));
  assert.ok(page.includes('Expressions of interest'));
  assert.ok(page.includes('href="/contributors"'));
  assert.ok(page.includes('No current salaried vacancies'));
  assert.ok(page.includes('Fair Work'));
  assert.ok(page.includes('<CareersEoiForm'));
  assert.ok(!page.includes('\u2014'), 'Careers page must not use em dashes');
});

test('Careers page carries structured data without duplicating BreadcrumbList or fabricating JobPosting', () => {
  assert.ok(page.includes("'@type': 'WebPage'"));
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('buildJobPostingSchemas('));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Working culture articulates all seven required principles', () => {
  assert.ok(careersData.includes('Purpose-led, commercially sustainable businesses'));
  assert.ok(careersData.includes('Open-source-first engineering'));
  assert.ok(careersData.includes('Evidence over assumptions'));
  assert.ok(careersData.includes('Responsible AI-assisted software development'));
  assert.ok(careersData.includes('Autonomy, transparency and intellectual curiosity'));
  assert.ok(careersData.includes('Sustainable working practices'));
  assert.ok(careersData.includes('Respect for customers, workers and communities'));
  assert.ok(!careersData.includes('\u2014'), 'careers.ts must not use em dashes');
});

test('Company mega menu and footer expose both Careers and Axion Contributors', () => {
  assert.ok(siteData.includes("'/careers'"));
  assert.ok(siteData.includes("'/contributors'"));
  assert.ok(siteData.includes("href: '/careers'"));
  assert.ok(siteData.includes("href: '/contributors'"));
});
