import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { listPublicWritingPosts } from '../src/lib/emdash-public-writing.ts';
import { collectCursorPages } from '../src/lib/collect-cursor-pages.ts';
import { staticNotFound } from '../src/lib/static-not-found.ts';
import { fetchPublishedInventory, comparePublishedInventory } from '../scripts/emdash-published-inventory.mjs';

const config = JSON.parse(readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, ''));
test('homepage uses assets; only the deferred fragment invokes the Worker', () => {
  assert.ok(!config.assets.run_worker_first.includes('/'));
  assert.ok(config.assets.run_worker_first.includes('/_server-islands/*'));
  assert.equal(config.assets.not_found_handling, '404-page');
});
test('PR previews are separated from production resources', () => {
  assert.notEqual(config.previews.d1_databases[0].database_id, config.d1_databases[0].database_id);
  assert.notEqual(config.previews.r2_buckets[0].bucket_name, config.r2_buckets[0].bucket_name);
  assert.notEqual(config.previews.kv_namespaces[0].id, config.kv_namespaces[0].id);
});
test('public writing inventory includes over 100 posts without body or FAQ queries', async () => {
  const rows = Array.from({ length: 130 }, (_, i) => ({
    slug: 'article-' + i, date: '2026-12-22', title: 'Article ' + i, description: 'Summary',
    category: 'Research', reading_minutes: 3, published_at: '2026-12-22T12:00:00Z',
  }));
  const result = await listPublicWritingPosts(undefined, async (sql, bindings) => {
    assert.match(sql, /status = 'published' AND deleted_at IS NULL/);
    assert.doesNotMatch(sql, /\bLIMIT\b|\bbody\b|faq_items/);
    assert.deepEqual(bindings, []);
    return rows;
  });
  assert.equal(result.posts.length, 130);
  assert.ok(result.posts.every((post) => !('body' in post)));
});
test('homepage query projects and limits only the latest three published articles', async () => {
  await listPublicWritingPosts({ limit: 3 }, async (sql, bindings) => {
    assert.match(sql, /ORDER BY date DESC, published_at DESC, id ASC LIMIT \?/);
    assert.deepEqual(bindings, [3]);
    return [];
  });
});
test('CMS cursor collection traverses all pages and fails on repeated cursor', async () => {
  let calls = 0;
  const all = await collectCursorPages(async (cursor, limit) => {
    calls++;
    assert.equal(limit, 100);
    return cursor ? { items: Array.from({ length: 30 }, (_, i) => i + 100) }
      : { items: Array.from({ length: 100 }, (_, i) => i), nextCursor: 'second' };
  });
  assert.equal(calls, 2);
  assert.equal(all.length, 130);
  const bounded = await collectCursorPages(async (_, limit) => {
    assert.equal(limit, 3);
    return { items: [1, 2, 3], nextCursor: 'unused' };
  }, 3);
  assert.deepEqual(bounded, [1, 2, 3]);
  await assert.rejects(collectCursorPages(async () => ({ items: [], nextCursor: 'stuck' })), /repeated cursor/);
});
test('missing CMS slug serves existing static HTML with 404 and no negative caching', async () => {
  const res = await staticNotFound(new URL('https://example.test/writing/no-such-post'), {
    async fetch(request) {
      assert.equal(new URL(request.url).pathname, '/404');
      assert.equal(request.headers.get('cookie'), null);
      return new Response('<h1>Static 404</h1>', {
        headers: { 'Content-Type': 'text/html', 'Cache-Control': 'public, max-age=900' },
      });
    },
  });
  assert.equal(res.status, 404);
  assert.equal(res.headers.get('Cache-Control'), 'private, no-store');
  assert.equal(await res.text(), '<h1>Static 404</h1>');
  const failed = await staticNotFound(new URL('https://example.test'), { async fetch() { throw new Error('assets offline'); } });
  assert.equal(failed.status, 404);
  assert.match(await failed.text(), /Page not found/);
});
test('independent inventory verifies all pages and identifies missing and stale sitemap URLs', async () => {
  const expected = await fetchPublishedInventory('https://example.test', 'test-token', async (url, init) => {
    assert.equal(init.redirect, 'error');
    assert.equal(url.searchParams.get('status'), 'published');
    const page = Number(url.searchParams.get('page'));
    const writing = url.pathname.endsWith('/writing');
    const items = writing ? Array.from({ length: page === 1 ? 25 : 1 }, (_, i) => ({
      slug: 'article-' + ((page - 1) * 25 + i), status: 'published',
    })) : [{ slug: 'privacy', status: 'published' }];
    return Response.json({ success: true, data: { items, total: writing ? 26 : 1 } });
  });
  assert.equal(expected.length, 27);
  const actual = expected.filter((p) => p !== '/writing/article-25').concat('/writing/deleted', '/');
  assert.deepEqual(comparePublishedInventory(expected, actual), {
    missing: ['/writing/article-25'], unexpected: ['/writing/deleted'],
  });
});
test('inventory refuses a draft or an incomplete numbered page', async () => {
  for (const items of [[{ slug: 'secret-draft', status: 'draft' }], []]) {
    await assert.rejects(fetchPublishedInventory('https://example.test', 'test-token', async () =>
      Response.json({ success: true, data: { items, total: 1 } })), /Invalid|Incomplete/);
  }
});
