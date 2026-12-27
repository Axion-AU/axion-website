import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import {
  EMDASH_MCP_PATH,
  encodeOrderCursor,
  handleMcpFastPath,
  hashApiToken,
} from '../src/lib/emdash-mcp-fast-path.ts';

const TOKEN = 'ec_pat_local_test_token';
const TOKEN_ID = 'tok_test';
const USER_ID = 'usr_test';

function tokenHash(token) {
  return createHash('sha256').update(token).digest('base64url');
}

function createFakeDb(handler) {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      const record = { sql, bindings: [] };
      const statement = {
        bind(...args) {
          record.bindings = args;
          return statement;
        },
        async all() {
          calls.push(record);
          return { results: await handler(sql, record.bindings) };
        },
      };
      return statement;
    },
  };
}

function defaultTokenRow(overrides = {}) {
  return {
    token_id: TOKEN_ID,
    user_id: USER_ID,
    scopes: JSON.stringify(['content:read']),
    expires_at: null,
    last_used_at: new Date().toISOString(),
    role: 30,
    disabled: 0,
    byline_field_count: 0,
    ...overrides,
  };
}

function mcpRequest(payload, overrides = {}) {
  const headers = new Headers({
    Authorization: `Bearer ${TOKEN}`,
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
  });
  for (const [key, value] of Object.entries(overrides.headers ?? {})) {
    if (value === null) headers.delete(key);
    else headers.set(key, value);
  }
  const method = overrides.method ?? 'POST';
  return new Request(`https://axionventures.com.au${EMDASH_MCP_PATH}`, {
    method,
    headers,
    ...(method === 'GET' || method === 'HEAD' ? {} : { body: overrides.body ?? JSON.stringify(payload) }),
  });
}

function parseSse(response) {
  return response
    .text()
    .then((body) => {
      const line = body.split('\n').find((entry) => entry.startsWith('data: '));
      return line ? JSON.parse(line.slice('data: '.length)) : null;
    });
}

function parseToolPayload(message) {
  return JSON.parse(message.result.content[0].text);
}

test('hashApiToken matches the base64url SHA-256 token hash EmDash stores', async () => {
  assert.equal(await hashApiToken(TOKEN), tokenHash(TOKEN));
});

test('initialize is answered with EmDash 1.8.0 protocol result and headers', async () => {
  const db = createFakeDb(async (sql) =>
    sql.includes('FROM _emdash_api_tokens') ? [defaultTokenRow()] : [],
  );
  const response = await handleMcpFastPath(
    mcpRequest({
      jsonrpc: '2.0',
      id: 0,
      method: 'initialize',
      params: {
        protocolVersion: '2025-03-26',
        capabilities: {},
        clientInfo: { name: 'ax15-test', version: '1.0' },
      },
    }),
    db,
  );
  assert.ok(response);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'text/event-stream');
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
  assert.equal(response.headers.get('cloudflare-cdn-cache-control'), 'no-store');
  assert.equal(await response.text(),
    'event: message\ndata: {"result":{"protocolVersion":"2025-03-26","capabilities":{"logging":{},"tools":{"listChanged":true}},"serverInfo":{"name":"emdash","version":"0.1.0"}},"jsonrpc":"2.0","id":0}\n\n');
  assert.equal(db.calls.filter((call) => call.sql.includes('FROM ec_writing')).length, 0);
});

test('notifications/initialized returns 202 with an empty body after auth', async () => {
  const db = createFakeDb(async (sql) =>
    sql.includes('FROM _emdash_api_tokens') ? [defaultTokenRow()] : [],
  );
  const response = await handleMcpFastPath(
    mcpRequest({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} }),
    db,
  );
  assert.ok(response);
  assert.equal(response.status, 202);
  assert.equal(await response.text(), '');
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
});

test('published content_list goes straight to D1 and preserves EmDash item shape', async () => {
  const row = {
    id: 'p01',
    slug: 'post-1',
    status: 'published',
    author_id: 'usr_author',
    primary_byline_id: null,
    created_at: '2026-12-21T00:00:00.000Z',
    updated_at: '2026-12-21T00:00:00.000Z',
    published_at: '2026-12-21T00:00:00.000Z',
    scheduled_at: null,
    deleted_at: null,
    version: 2,
    live_revision_id: null,
    draft_revision_id: null,
    locale: 'en',
    translation_group: null,
    title: 'Post 1',
    description: 'Description 1',
    category: 'Engineering',
    date: '2026-12-21',
    reading_minutes: 4,
    faq_items: JSON.stringify([{ question: 'Q?', answer: 'A.' }]),
    body: JSON.stringify([{ _type: 'block', _key: 'k1', children: [] }]),
  };
  const db = createFakeDb(async (sql, bindings) => {
    if (sql.includes('FROM _emdash_api_tokens')) return [defaultTokenRow()];
    if (sql.includes('SELECT COUNT(*) AS count FROM ec_writing')) return [{ count: 1 }];
    if (sql.includes('SELECT * FROM ec_writing')) {
      assert.match(sql, /deleted_at IS NULL AND status = \?/);
      assert.match(sql, /ORDER BY created_at DESC, id DESC LIMIT \?/);
      assert.deepEqual(bindings, ['published', 11]);
      return [row];
    }
    if (sql.includes('FROM _emdash_content_bylines')) return [];
    return [];
  });
  const response = await handleMcpFastPath(
    mcpRequest({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: 'content_list', arguments: { collection: 'writing', status: 'published', limit: 10 } },
    }),
    db,
  );
  assert.ok(response);
  const message = await parseSse(response);
  assert.deepEqual(Object.keys(message), ['result', 'jsonrpc', 'id']);
  assert.equal(message.id, 1);
  const payload = parseToolPayload(message);
  assert.deepEqual(Object.keys(payload), ['items', 'total']);
  assert.equal(payload.total, 1);
  assert.deepEqual(payload.items[0], {
    id: 'p01',
    type: 'writing',
    slug: 'post-1',
    status: 'published',
    data: {
      title: 'Post 1',
      description: 'Description 1',
      category: 'Engineering',
      date: '2026-12-21',
      reading_minutes: 4,
      faq_items: [{ question: 'Q?', answer: 'A.' }],
      body: [{ _type: 'block', _key: 'k1', children: [] }],
    },
    authorId: 'usr_author',
    primaryBylineId: null,
    createdAt: '2026-12-21T00:00:00.000Z',
    updatedAt: '2026-12-21T00:00:00.000Z',
    publishedAt: '2026-12-21T00:00:00.000Z',
    scheduledAt: null,
    liveRevisionId: null,
    draftRevisionId: null,
    version: 2,
    locale: 'en',
    translationGroup: null,
    bylines: [],
    byline: null,
  });
});

test('content_list hydrates explicit credits and strips draft-only fields for subscribers', async () => {
  const row = {
    id: 'p02',
    slug: 'post-2',
    status: 'published',
    author_id: 'usr_author',
    primary_byline_id: null,
    created_at: '2026-12-22T00:00:00.000Z',
    updated_at: '2026-12-22T00:00:00.000Z',
    published_at: '2026-12-22T00:00:00.000Z',
    scheduled_at: null,
    version: 3,
    live_revision_id: null,
    draft_revision_id: 'rev_hidden',
    locale: 'en',
    translation_group: null,
    title: 'Post 2',
  };
  const db = createFakeDb(async (sql, bindings) => {
    if (sql.includes('FROM _emdash_api_tokens')) {
      return [defaultTokenRow({ role: 10, scopes: JSON.stringify(['content:read']) })];
    }
    if (sql.includes('SELECT COUNT(*) AS count FROM ec_writing')) return [{ count: 1 }];
    if (sql.includes('SELECT * FROM ec_writing')) {
      // A subscriber asking for drafts still gets published only.
      assert.deepEqual(bindings, ['published', 11]);
      return [row];
    }
    if (sql.includes('FROM _emdash_content_bylines')) {
      return [
        {
          content_id: 'p02',
          sort_order: 0,
          role_label: null,
          id: 'b1',
          slug: 'author',
          display_name: 'Author',
          bio: null,
          avatar_media_id: null,
          avatar_storage_key: null,
          avatar_alt: null,
          avatar_blurhash: null,
          avatar_dominant_color: null,
          website_url: null,
          user_id: null,
          is_guest: 0,
          created_at: '2026-12-15T00:00:00.000Z',
          updated_at: '2026-12-15T00:00:00.000Z',
          locale: 'en',
          translation_group: 'b1',
        },
      ];
    }
    return [];
  });
  const response = await handleMcpFastPath(
    mcpRequest({
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: { name: 'content_list', arguments: { collection: 'writing', status: 'draft', limit: 10 } },
    }),
    db,
  );
  assert.ok(response);
  const payload = parseToolPayload(await parseSse(response));
  const item = payload.items[0];
  assert.equal(item.status, 'published');
  assert.equal('version' in item, false);
  assert.equal('draftRevisionId' in item, false);
  assert.equal(item.bylines.length, 1);
  assert.equal(item.bylines[0].source, 'explicit');
  assert.equal(item.bylines[0].byline.displayName, 'Author');
  assert.deepEqual(item.bylines[0].byline.customFields, {});
  assert.equal(item.byline.displayName, 'Author');
});

test('draft content_list merges staged revision data for contributors', async () => {
  const row = {
    id: 'd01',
    slug: 'draft-1',
    status: 'draft',
    author_id: 'usr_author',
    primary_byline_id: null,
    created_at: '2026-12-25T00:00:00.000Z',
    updated_at: '2026-12-25T00:00:00.000Z',
    published_at: null,
    scheduled_at: null,
    version: 1,
    live_revision_id: null,
    draft_revision_id: 'rev_d01',
    locale: 'en',
    translation_group: null,
    title: '',
    body: 'null',
  };
  const db = createFakeDb(async (sql, bindings) => {
    if (sql.includes('FROM _emdash_api_tokens')) return [defaultTokenRow({ role: 30 })];
    if (sql.includes('SELECT COUNT(*) AS count FROM ec_writing')) return [{ count: 1 }];
    if (sql.includes('SELECT * FROM ec_writing')) {
      assert.deepEqual(bindings, ['draft', 11]);
      return [row];
    }
    if (sql.includes('FROM revisions')) {
      assert.equal(bindings[0], 'writing');
      assert.equal(bindings[1], 'rev_d01');
      return [
        {
          id: 'rev_d01',
          entry_id: 'd01',
          data: JSON.stringify({
            title: 'Staged draft title',
            body: [{ _type: 'block', _key: 'k1', children: [] }],
            _internal: 'ignored',
          }),
        },
      ];
    }
    if (sql.includes('FROM _emdash_content_bylines')) return [];
    return [];
  });
  const response = await handleMcpFastPath(
    mcpRequest({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'content_list', arguments: { collection: 'writing', status: 'draft', limit: 10 } },
    }),
    db,
  );
  assert.ok(response);
  const payload = parseToolPayload(await parseSse(response));
  const item = payload.items[0];
  assert.equal(item.data.title, 'Staged draft title');
  assert.deepEqual(item.data.body, [{ _type: 'block', _key: 'k1', children: [] }]);
  assert.equal('_internal' in item.data, false);
  assert.equal(item.version, 1);
});

test('draft revisions with naive datetimes fall back to EmDash timezone normalisation', async () => {
  const row = {
    id: 'd02',
    slug: 'draft-2',
    status: 'draft',
    author_id: 'usr_author',
    primary_byline_id: null,
    created_at: '2026-12-25T00:00:00.000Z',
    updated_at: '2026-12-25T00:00:00.000Z',
    published_at: null,
    scheduled_at: null,
    version: 1,
    live_revision_id: null,
    draft_revision_id: 'rev_d02',
    locale: 'en',
    translation_group: null,
    title: '',
  };
  const db = createFakeDb(async (sql) => {
    if (sql.includes('FROM _emdash_api_tokens')) return [defaultTokenRow({ role: 30 })];
    if (sql.includes('SELECT COUNT(*) AS count FROM ec_writing')) return [{ count: 1 }];
    if (sql.includes('SELECT * FROM ec_writing')) return [row];
    if (sql.includes('FROM revisions')) {
      return [{ id: 'rev_d02', entry_id: 'd02', data: JSON.stringify({ date: '2026-12-24', title: 'Naive' }) }];
    }
    return [];
  });
  const response = await handleMcpFastPath(
    mcpRequest({
      jsonrpc: '2.0',
      id: 12,
      method: 'tools/call',
      params: { name: 'content_list', arguments: { collection: 'writing', status: 'draft', limit: 10 } },
    }),
    db,
  );
  assert.equal(response, null);
});

test('author-linked byline is inferred when an item has no explicit credit', async () => {
  const row = {
    id: 'p04',
    slug: 'post-4',
    status: 'published',
    author_id: 'usr_author',
    primary_byline_id: null,
    created_at: '2026-12-25T00:00:00.000Z',
    updated_at: '2026-12-25T00:00:00.000Z',
    published_at: '2026-12-25T00:00:00.000Z',
    scheduled_at: null,
    version: 1,
    live_revision_id: null,
    draft_revision_id: null,
    locale: 'en',
    translation_group: null,
    title: 'Post 4',
  };
  const bylineRow = {
    id: 'b1',
    slug: 'author',
    display_name: 'Author',
    bio: null,
    avatar_media_id: null,
    avatar_storage_key: null,
    avatar_alt: null,
    avatar_blurhash: null,
    avatar_dominant_color: null,
    website_url: null,
    user_id: 'usr_author',
    is_guest: 0,
    created_at: '2026-12-15T00:00:00.000Z',
    updated_at: '2026-12-15T00:00:00.000Z',
    locale: 'en',
    translation_group: 'b1',
  };
  const db = createFakeDb(async (sql, bindings) => {
    if (sql.includes('FROM _emdash_api_tokens')) return [defaultTokenRow()];
    if (sql.includes('SELECT COUNT(*) AS count FROM ec_writing')) return [{ count: 1 }];
    if (sql.includes('SELECT * FROM ec_writing')) return [row];
    if (sql.includes('FROM _emdash_content_bylines')) return [];
    if (sql.includes('FROM _emdash_bylines b')) {
      assert.deepEqual(bindings, ['usr_author']);
      return [bylineRow];
    }
    return [];
  });
  const response = await handleMcpFastPath(
    mcpRequest({
      jsonrpc: '2.0',
      id: 13,
      method: 'tools/call',
      params: { name: 'content_list', arguments: { collection: 'writing', status: 'published', limit: 10 } },
    }),
    db,
  );
  assert.ok(response);
  const payload = parseToolPayload(await parseSse(response));
  assert.equal(payload.items[0].bylines[0].source, 'inferred');
  assert.equal(payload.items[0].byline.displayName, 'Author');
  assert.deepEqual(payload.items[0].byline.customFields, {});
});

test('cursor pagination matches EmDash cursor encoding for non-null and nullable order fields', async () => {
  const rows = [
    {
      id: 'p03',
      slug: 'post-3',
      status: 'published',
      author_id: null,
      primary_byline_id: null,
      created_at: '2026-12-24T00:00:00.000Z',
      updated_at: '2026-12-24T00:00:00.000Z',
      published_at: '2026-12-24T00:00:00.000Z',
      scheduled_at: null,
      version: 1,
      live_revision_id: null,
      draft_revision_id: null,
      locale: 'en',
      translation_group: null,
      title: 'Post 3',
    },
    {
      id: 'p02',
      slug: 'post-2',
      status: 'published',
      author_id: null,
      primary_byline_id: null,
      created_at: '2026-12-23T00:00:00.000Z',
      updated_at: '2026-12-23T00:00:00.000Z',
      published_at: '2026-12-23T00:00:00.000Z',
      scheduled_at: null,
      version: 1,
      live_revision_id: null,
      draft_revision_id: null,
      locale: 'en',
      translation_group: null,
      title: 'Post 2',
    },
  ];
  const db = createFakeDb(async (sql) => {
    if (sql.includes('FROM _emdash_api_tokens')) return [defaultTokenRow()];
    if (sql.includes('SELECT COUNT(*) AS count FROM ec_writing')) return [{ count: 3 }];
    if (sql.includes('SELECT * FROM ec_writing')) return rows;
    if (sql.includes('FROM _emdash_content_bylines')) return [];
    return [];
  });

  const first = await handleMcpFastPath(
    mcpRequest({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'content_list', arguments: { collection: 'writing', status: 'published', limit: 1 } },
    }),
    db,
  );
  assert.ok(first);
  const firstPayload = parseToolPayload(await parseSse(first));
  assert.deepEqual(Object.keys(firstPayload), ['items', 'nextCursor', 'total']);
  assert.equal(firstPayload.items.length, 1);
  assert.equal(
    firstPayload.nextCursor,
    encodeOrderCursor('2026-12-24T00:00:00.000Z', 'p03'),
  );
  assert.deepEqual(JSON.parse(Buffer.from(firstPayload.nextCursor, 'base64').toString('utf8')), {
    orderValue: '2026-12-24T00:00:00.000Z',
    id: 'p03',
  });

  // publishedAt is a nullable order field: EmDash wraps the value in a
  // versioned JSON payload inside orderValue.
  const nullableDb = createFakeDb(async (sql, bindings) => {
    if (sql.includes('FROM _emdash_api_tokens')) return [defaultTokenRow()];
    if (sql.includes('SELECT COUNT(*) AS count FROM ec_writing')) return [{ count: 3 }];
    if (sql.includes('SELECT * FROM ec_writing')) {
      assert.match(sql, /ORDER BY published_at DESC NULLS FIRST, id DESC LIMIT \?/);
      assert.deepEqual(bindings, ['published', 2]);
      return rows;
    }
    if (sql.includes('FROM _emdash_content_bylines')) return [];
    return [];
  });
  const nullableFirst = await handleMcpFastPath(
    mcpRequest({
      jsonrpc: '2.0',
      id: 5,
      method: 'tools/call',
      params: {
        name: 'content_list',
        arguments: {
          collection: 'writing',
          status: 'published',
          limit: 1,
          orderBy: 'publishedAt',
          order: 'desc',
        },
      },
    }),
    nullableDb,
  );
  assert.ok(nullableFirst);
  const nullablePayload = parseToolPayload(await parseSse(nullableFirst));
  const decoded = JSON.parse(Buffer.from(nullablePayload.nextCursor, 'base64').toString('utf8'));
  assert.equal(decoded.id, 'p03');
  assert.deepEqual(JSON.parse(decoded.orderValue), {
    version: 1,
    field: 'publishedAt',
    value: '2026-12-24T00:00:00.000Z',
  });

  const pageTwoDb = createFakeDb(async (sql, bindings) => {
    if (sql.includes('FROM _emdash_api_tokens')) return [defaultTokenRow()];
    if (sql.includes('SELECT COUNT(*) AS count FROM ec_writing')) return [{ count: 3 }];
    if (sql.includes('SELECT * FROM ec_writing')) {
      assert.match(sql, /\(published_at, id\) < \(\?, \?\)/);
      assert.deepEqual(bindings, ['published', '2026-12-24T00:00:00.000Z', 'p03', 2]);
      return [rows[1]];
    }
    if (sql.includes('FROM _emdash_content_bylines')) return [];
    return [];
  });
  const pageTwo = await handleMcpFastPath(
    mcpRequest({
      jsonrpc: '2.0',
      id: 6,
      method: 'tools/call',
      params: {
        name: 'content_list',
        arguments: {
          collection: 'writing',
          status: 'published',
          limit: 1,
          orderBy: 'publishedAt',
          order: 'desc',
          cursor: nullablePayload.nextCursor,
        },
      },
    }),
    pageTwoDb,
  );
  assert.ok(pageTwo);
  assert.equal(parseToolPayload(await parseSse(pageTwo)).items[0].id, 'p02');
});

test('invalid, expired, disabled, unscoped tokens and unsupported calls fall back to EmDash', async () => {
  const payload = {
    jsonrpc: '2.0',
    id: 7,
    method: 'tools/call',
    params: { name: 'content_list', arguments: { collection: 'writing', status: 'published', limit: 10 } },
  };
  const cases = [
    () => createFakeDb(async () => []),
    () => createFakeDb(async (sql) => (sql.includes('FROM _emdash_api_tokens') ? [defaultTokenRow({ expires_at: '2020-01-01T00:00:00Z' })] : [])),
    () => createFakeDb(async (sql) => (sql.includes('FROM _emdash_api_tokens') ? [defaultTokenRow({ disabled: 1 })] : [])),
    () => createFakeDb(async (sql) => (sql.includes('FROM _emdash_api_tokens') ? [defaultTokenRow({ scopes: JSON.stringify(['media:read']) })] : [])),
  ];
  for (const makeDb of cases) {
    assert.equal(await handleMcpFastPath(mcpRequest(payload), makeDb()), null);
  }

  const validDb = createFakeDb(async (sql) =>
    sql.includes('FROM _emdash_api_tokens') ? [defaultTokenRow()] : [],
  );
  assert.equal(
    await handleMcpFastPath(mcpRequest({ jsonrpc: '2.0', id: 8, method: 'tools/list' }), validDb),
    null,
  );
  assert.equal(
    await handleMcpFastPath(
      mcpRequest({
        jsonrpc: '2.0',
        id: 9,
        method: 'tools/call',
        params: { name: 'content_create', arguments: { collection: 'writing', data: {} } },
      }),
      validDb,
    ),
    null,
  );
  assert.equal(
    await handleMcpFastPath(
      mcpRequest({
        jsonrpc: '2.0',
        id: 10,
        method: 'tools/call',
        params: { name: 'content_list', arguments: { collection: 'writing', markdown: true } },
      }),
      validDb,
    ),
    null,
  );
  assert.equal(
    await handleMcpFastPath(
      mcpRequest({
        jsonrpc: '2.0',
        id: 11,
        method: 'tools/call',
        params: { name: 'content_list', arguments: { collection: 'pages' } },
      }),
      validDb,
    ),
    null,
  );
  assert.equal(
    await handleMcpFastPath(
      mcpRequest(payload, { headers: { Accept: 'application/json' } }),
      validDb,
    ),
    null,
  );
  assert.equal(await handleMcpFastPath(mcpRequest(payload, { method: 'GET' }), validDb), null);
});

test('last_used_at is refreshed through waitUntil when stale, throttled otherwise', async () => {
  const scheduled = [];
  const staleDb = createFakeDb(async (sql) =>
    sql.includes('FROM _emdash_api_tokens') ? [defaultTokenRow({ last_used_at: null })] : [],
  );
  const response = await handleMcpFastPath(
    mcpRequest({ jsonrpc: '2.0', id: 0, method: 'initialize', params: { protocolVersion: '2025-03-26' } }),
    staleDb,
    { now: () => Date.parse('2026-12-27T01:00:00Z'), schedule: (task) => scheduled.push(task) },
  );
  assert.ok(response);
  assert.equal(scheduled.length, 1);
  await Promise.all(scheduled);
  const update = staleDb.calls.find((call) => call.sql.startsWith('UPDATE _emdash_api_tokens'));
  assert.ok(update);
  assert.equal(update.bindings[0], '2026-12-27T01:00:00.000Z');
  assert.equal(update.bindings[1], TOKEN_ID);

  const freshScheduled = [];
  const freshDb = createFakeDb(async (sql) =>
    sql.includes('FROM _emdash_api_tokens')
      ? [defaultTokenRow({ last_used_at: '2026-12-27T00:59:00.000Z' })]
      : [],
  );
  assert.ok(
    await handleMcpFastPath(
      mcpRequest({ jsonrpc: '2.0', id: 0, method: 'initialize', params: { protocolVersion: '2025-03-26' } }),
      freshDb,
      { now: () => Date.parse('2026-12-27T01:00:00Z'), schedule: (task) => freshScheduled.push(task) },
    ),
  );
  assert.equal(freshScheduled.length, 0);
  assert.equal(freshDb.calls.some((call) => call.sql.startsWith('UPDATE _emdash_api_tokens')), false);
});
