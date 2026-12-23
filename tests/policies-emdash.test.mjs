import assert from 'node:assert/strict';
import test from 'node:test';
import { entryToPolicy, sortPolicies } from '../src/lib/emdash-policies.ts';

test('EmDash policy entry maps to the pre-migration view model shape', () => {
  const policy = entryToPolicy({
    slug: 'privacy',
    updatedAt: '2026-12-15T00:00:00.000Z',
    data: {
      display_order: 3,
      title: 'Privacy and your data',
      summary: 'What the website collects.',
      seo_description: 'How Axion handles enquiries.',
      owner: 'Ethan Cornwill',
      version: '2026.1',
      effective_date: '2026-12-15',
      last_reviewed_date: '2026-12-15',
      commitments: [{ paragraph: 'First commitment.' }, 'Second commitment.', { paragraph: '  ' }],
      aims: 'Aim text.',
      faq_items: [
        { question: 'Q?', answer: 'A.' },
        { question: '', answer: 'Dropped.' },
      ],
      change_notes: 'Internal note that must never reach public output.',
    },
  });

  assert.equal(policy.slug, 'privacy');
  assert.equal(policy.number, '03');
  assert.equal(policy.title, 'Privacy and your data');
  assert.equal(policy.seoDescription, 'How Axion handles enquiries.');
  assert.deepEqual(policy.commitments, ['First commitment.', 'Second commitment.']);
  assert.equal(policy.faq.length, 1);
  assert.equal(policy.owner, 'Ethan Cornwill');
  assert.equal(policy.version, '2026.1');
  assert.equal(policy.effectiveDate, '2026-12-15');
  assert.equal('changeNotes' in policy, false);
  assert.equal(JSON.stringify(policy).includes('Internal note'), false);
});

test('policies sort by display order with title tie-break', () => {
  const sorted = sortPolicies([
    { slug: 'b', title: 'Beta', displayOrder: 2 },
    { slug: 'a', title: 'Alpha', displayOrder: 2 },
    { slug: 'c', title: 'Gamma', displayOrder: 1 },
  ]);
  assert.deepEqual(sorted.map((p) => p.slug), ['c', 'a', 'b']);
});

test('policy routes are server rendered from EmDash and drafts cannot render publicly', async () => {
  const { readFile } = await import('node:fs/promises');
  const detail = await readFile(new URL('../src/pages/policies/[slug].astro', import.meta.url), 'utf8');
  assert.match(detail, /export const prerender = false/);
  assert.match(detail, /getPolicy\(slug\)/);
  assert.match(detail, /return staticNotFound\(Astro\.url\)/);
  assert.match(detail, /Astro\.cache\.set\(false\)/);
  assert.doesNotMatch(detail, /eyebrow=/);
  assert.doesNotMatch(detail, /from '@\/data\/policies'/);

  const index = await readFile(new URL('../src/pages/policies/index.astro', import.meta.url), 'utf8');
  assert.match(index, /export const prerender = false/);
  assert.match(index, /listPolicies\(\)/);
  assert.doesNotMatch(index, /from '@\/data\/policies'/);
});
