import assert from 'node:assert/strict';
import test from 'node:test';
import {
  entryToWritingPost,
  entryToWritingSummary,
  sortWritingPosts,
} from '../src/lib/writing-view-model.ts';

const entry = {
  slug: 'example-post',
  publishedAt: '2026-12-20T01:00:00Z',
  data: {
    title: 'Example post',
    description: 'A description',
    date: '2026-12-20',
    category: 'Research',
    reading_minutes: 4,
    target_query: 'example',
    body: [
      { _type: 'block', _key: 'a', style: 'normal', children: [{ _type: 'span', text: 'Hello' }] },
    ],
    faq_heading: 'Questions',
    faq_items: [{ question: 'Why?', answer: 'Because.' }],
  },
};

test('summary mapping omits the article body but keeps listing fields', () => {
  const summary = entryToWritingSummary(entry);
  assert.equal(summary.slug, 'example-post');
  assert.equal(summary.title, 'Example post');
  assert.equal(summary.description, 'A description');
  assert.equal(summary.category, 'Research');
  assert.equal(summary.readingMinutes, 4);
  assert.equal(summary.publishedAt, '2026-12-20T01:00:00Z');
  assert.ok(summary.faq, 'faq metadata is small and stays available to summaries');
  assert.ok(!('body' in summary), 'listings must not map the PortableText body');
});

test('full mapping still carries the PortableText body for the article page', () => {
  const post = entryToWritingPost(entry);
  assert.equal(post.body.length, 1);
  assert.equal(post.body[0]._type, 'block');
});

test('sorting summaries keeps newest first and breaks same-date ties by publishedAt', () => {
  const sorted = sortWritingPosts([
    { date: '2026-12-19', title: 'older' },
    { date: '2026-12-20', publishedAt: '2026-12-20T00:00:00Z', title: 'same-day early' },
    { date: '2026-12-20', publishedAt: '2026-12-20T02:00:00Z', title: 'same-day late' },
  ]);
  assert.deepEqual(
    sorted.map((post) => post.title),
    ['same-day late', 'same-day early', 'older'],
  );
});
