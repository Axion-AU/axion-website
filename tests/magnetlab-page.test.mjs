import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { pastVentures } from '../src/data/ventures.ts';

const template = readFileSync(
  new URL('../src/pages/ventures/[slug].astro', import.meta.url),
  'utf8',
);
const magnetlab = pastVentures.find((v) => v.slug === 'magnetlab');

test('MagnetLab route preserves BreadcrumbList via BaseLayout without duplicate schema', () => {
  assert.ok(template.includes('breadcrumbs={['));
  assert.ok(!template.includes("'@type': 'BreadcrumbList'"));
  assert.ok(template.includes('/ventures/${item.routeSlug}'));
});

test('MagnetLab venture entry stays grounded in founder history without inventing client status or pricing', () => {
  assert.ok(magnetlab);
  assert.equal(magnetlab.status, 'Prior professional experience');
  const combined = `${magnetlab.summary} ${magnetlab.sections.flatMap((s) => s.body).join(' ')}`;
  assert.match(combined, /Ethan Cornwill/);
  assert.match(combined, /MagnetLab/);
  assert.match(combined, /software engineering and technical leadership/i);
  assert.doesNotMatch(combined, /A\$/);
});
