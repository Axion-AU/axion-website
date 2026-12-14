import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { pastVentures } from '../src/data/ventures.ts';

const template = readFileSync(
  new URL('../src/pages/ventures/[slug].astro', import.meta.url),
  'utf8',
);
const merryBerry = pastVentures.find((v) => v.slug === 'merry-berry-acai');

test('Merry Berry route preserves BreadcrumbList via BaseLayout without duplicate schema', () => {
  assert.ok(template.includes('breadcrumbs={['));
  assert.ok(!template.includes("'@type': 'BreadcrumbList'"));
  assert.ok(template.includes('/ventures/${item.routeSlug}'));
});

test('Merry Berry venture entry stays grounded in published archived student-project facts', () => {
  assert.ok(merryBerry);
  assert.equal(merryBerry.year, '2023');
  assert.equal(merryBerry.status, 'Archived');
  const combined = `${merryBerry.summary} ${merryBerry.sections.flatMap((s) => s.body).join(' ')}`;
  assert.match(combined, /university project/i);
  assert.match(combined, /remote/i);
  assert.match(combined, /clear ownership and deliverables/i);
  assert.doesNotMatch(combined, /A\$/);
});
