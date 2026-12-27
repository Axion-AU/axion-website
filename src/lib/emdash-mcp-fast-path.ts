/**
 * Read-only fast path for EmDash's MCP endpoint (AX-15).
 *
 * Every authenticated POST /_emdash/api/mcp request otherwise pays the full
 * EmDash middleware runtime plus a fresh McpServer with all 78 tools (and
 * their Zod schemas) registered before the JSON-RPC message is handled. On
 * Workers Free that fixed cost is already around the 10 ms CPU limit, even
 * when the only work is an `initialize`, `notifications/initialized` or a
 * read-only `content_list` poll.
 *
 * The editorial hypervisor only performs those three calls against the
 * `writing` collection. This module answers them directly from D1, using the
 * same PAT lookup, role/scope checks, query semantics and response shape as
 * EmDash 1.8.0. Every other method, tool, argument shape, invalid token or
 * database error falls through to the unmodified EmDash middleware and route,
 * so writes, admin, tools/list and debugging keep working exactly as before.
 */
export const EMDASH_MCP_PATH = '/_emdash/api/mcp';

const MCP_PROTOCOL_VERSION = '2025-03-26';
const WRITING_COLLECTION = 'writing';
const ROLE_CONTRIBUTOR = 20;
const MAX_CURSOR_LENGTH = 4096;
const MAX_FAST_PATH_BODY_CHARS = 16 * 1024;
const LAST_USED_THROTTLE_MS = 15 * 60 * 1000;

/**
 * EmDash's default content security policy for /_emdash responses (no
 * registry or custom storage endpoint configured).
 */
const MCP_CONTENT_SECURITY_POLICY =
  "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; form-action 'self'; frame-src 'self' https:; frame-ancestors 'none'; img-src 'self' https: data: blob:; media-src 'self' blob: https:; object-src 'none'; base-uri 'self'";

const SYSTEM_COLUMNS = new Set([
  'id',
  'slug',
  'status',
  'author_id',
  'primary_byline_id',
  'created_at',
  'updated_at',
  'published_at',
  'scheduled_at',
  'deleted_at',
  'version',
  'live_revision_id',
  'draft_revision_id',
  'locale',
  'translation_group',
]);

/** EmDash's ORDER_FIELD_COLUMNS plus the writing collection's sortable extras. */
const ORDER_COLUMNS: Record<string, string> = {
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  publishedAt: 'published_at',
  scheduledAt: 'scheduled_at',
  deletedAt: 'deleted_at',
  title: 'title',
  name: 'name',
  slug: 'slug',
  status: 'status',
  locale: 'locale',
  date: 'date',
};

/** EmDash keeps plain {orderValue,id} cursors for these columns. */
const NON_NULL_ORDER_COLUMNS = new Set(['created_at', 'updated_at', 'status', 'locale']);

type JsonObject = Record<string, unknown>;

interface TokenRow {
  token_id: string;
  user_id: string;
  scopes: string;
  expires_at: string | null;
  last_used_at: string | null;
  role: number;
  disabled: number | boolean;
  byline_field_count: number;
}

interface AuthenticatedToken {
  tokenId: string;
  userId: string;
  scopes: string[];
  role: number;
  canReadDrafts: boolean;
}

interface WritingItem {
  id: unknown;
  type: 'writing';
  slug: unknown;
  status: unknown;
  data: JsonObject;
  authorId: unknown;
  primaryBylineId: unknown;
  createdAt: unknown;
  updatedAt: unknown;
  publishedAt: unknown;
  scheduledAt: unknown;
  liveRevisionId: unknown;
  draftRevisionId: unknown;
  version: number;
  locale: unknown;
  translationGroup: unknown;
  bylines?: JsonObject[];
  byline?: JsonObject | null;
}

export interface McpFastPathOptions {
  now?: () => number;
  /** Cloudflare `waitUntil`, used for EmDash's token last_used_at bookkeeping. */
  schedule?: (task: Promise<unknown>) => void;
}

function isRecord(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function query<T = Record<string, unknown>>(
  db: D1Database,
  sql: string,
  bindings: unknown[] = [],
): Promise<T[]> {
  const statement = bindings.length > 0 ? db.prepare(sql).bind(...bindings) : db.prepare(sql);
  const result = await statement.all();
  return (result.results ?? []) as T[];
}

function bytesToBase64(bytes: Uint8Array): string {
  const native = (bytes as unknown as { toBase64?: () => string }).toBase64;
  if (typeof native === 'function') return native.call(bytes);
  let binary = '';
  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index]!);
  }
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array | null {
  try {
    const ctor = Uint8Array as unknown as { fromBase64?: (text: string) => Uint8Array };
    if (typeof ctor.fromBase64 === 'function') return ctor.fromBase64(value);
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return bytes;
  } catch {
    return null;
  }
}

function encodeBase64(text: string): string {
  return bytesToBase64(new TextEncoder().encode(text));
}

function decodeBase64(text: string): string | null {
  const bytes = base64ToBytes(text);
  if (!bytes) return null;
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

/** EmDash token hash: base64url(SHA-256(raw token)), no padding. */
export async function hashApiToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return bytesToBase64(new Uint8Array(digest))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/** EmDash ContentRepository cursor: base64(JSON.stringify({orderValue, id})). */
export function encodeOrderCursor(orderValue: string, id: string): string {
  return encodeBase64(JSON.stringify({ orderValue, id }));
}

function decodeOrderCursor(cursor: string): { orderValue: string; id: string } | null {
  const decoded = decodeBase64(cursor);
  if (decoded === null) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(decoded);
  } catch {
    return null;
  }
  if (!isRecord(parsed)) return null;
  if (typeof parsed.orderValue !== 'string' || typeof parsed.id !== 'string') return null;
  return { orderValue: parsed.orderValue, id: parsed.id };
}

/**
 * Mirrors EmDash's nullable-order cursor decoding for a nullable column:
 * first the versioned `{version:1, field, value}` payload, then the legacy
 * plain `orderValue` form (`""` means NULL).
 */
function decodeNullableCursorValue(
  orderValue: string,
  orderField: string,
): { ok: true; value: string | number | null } | { ok: false } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(orderValue);
  } catch {
    return { ok: true, value: orderValue === '' ? null : orderValue };
  }
  if (!isRecord(parsed)) return { ok: true, value: orderValue === '' ? null : orderValue };
  const validValue =
    parsed.value === null || typeof parsed.value === 'string' || typeof parsed.value === 'number';
  if (parsed.version !== 1 || parsed.field !== orderField || !validValue) return { ok: false };
  return { ok: true, value: parsed.value as string | number | null };
}

function encodeNullableOrderCursor(orderField: string, value: unknown, id: string): string {
  const payload = { version: 1, field: orderField, value };
  return encodeOrderCursor(JSON.stringify(payload), id);
}

async function authenticatePat(
  db: D1Database,
  token: string,
  options: McpFastPathOptions,
): Promise<AuthenticatedToken | null> {
  const now = options.now ? options.now() : Date.now();
  const tokenHash = await hashApiToken(token);
  const rows = await query<TokenRow>(
    db,
    `SELECT t.id AS token_id, t.user_id AS user_id, t.scopes AS scopes,
            t.expires_at AS expires_at, t.last_used_at AS last_used_at,
            u.role AS role, u.disabled AS disabled,
            (SELECT COUNT(*) FROM _emdash_byline_fields) AS byline_field_count
       FROM _emdash_api_tokens t
       JOIN users u ON u.id = t.user_id
      WHERE t.token_hash = ?
      LIMIT 1`,
    [tokenHash],
  );
  const row = rows[0];
  if (!row) return null;
  if (row.expires_at && new Date(row.expires_at).getTime() < now) return null;
  if (row.disabled === 1 || row.disabled === true) return null;
  // Custom byline fields change the hydrated byline shape; keep the full
  // EmDash path if the site ever defines any.
  if (Number(row.byline_field_count ?? 0) > 0) return null;

  let scopes: unknown;
  try {
    scopes = JSON.parse(row.scopes);
  } catch {
    return null;
  }
  if (!Array.isArray(scopes) || scopes.some((scope) => typeof scope !== 'string')) return null;
  const tokenScopes = scopes as string[];
  if (!tokenScopes.includes('admin') && !tokenScopes.includes('content:read')) return null;

  const role = typeof row.role === 'number' ? row.role : Number(row.role) || 0;

  // EmDash records last_used_at after a successful token lookup. Keep the
  // audit column fresh without adding a write to every poll.
  const lastUsed = row.last_used_at ? Date.parse(row.last_used_at) : NaN;
  if (!Number.isFinite(lastUsed) || now - lastUsed > LAST_USED_THROTTLE_MS) {
    const task = query(
      db,
      'UPDATE _emdash_api_tokens SET last_used_at = ? WHERE id = ?',
      [new Date(now).toISOString(), row.token_id],
    ).catch(() => []);
    if (options.schedule) options.schedule(task);
  }

  return {
    tokenId: row.token_id,
    userId: row.user_id,
    scopes: tokenScopes,
    role,
    canReadDrafts: role >= ROLE_CONTRIBUTOR,
  };
}

function deserializeValue(value: unknown): unknown {
  if (typeof value === 'string' && (value.startsWith('{') || value.startsWith('['))) {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  return value;
}

function mapWritingRow(row: Record<string, unknown>): WritingItem {
  const data: JsonObject = {};
  for (const [key, value] of Object.entries(row)) {
    if (!SYSTEM_COLUMNS.has(key) && value !== null) data[key] = deserializeValue(value);
  }
  return {
    id: row.id,
    type: 'writing',
    slug: row.slug,
    status: row.status,
    data,
    authorId: row.author_id,
    primaryBylineId: row.primary_byline_id ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
    scheduledAt: row.scheduled_at,
    liveRevisionId: row.live_revision_id ?? null,
    draftRevisionId: row.draft_revision_id ?? null,
    version: typeof row.version === 'number' ? row.version : 1,
    locale: row.locale ?? null,
    translationGroup: row.translation_group ?? null,
  };
}

function rowToByline(row: Record<string, unknown>): JsonObject {
  return {
    id: row.id,
    slug: row.slug,
    displayName: row.display_name,
    bio: row.bio,
    avatarMediaId: row.avatar_media_id,
    avatarStorageKey: row.avatar_storage_key ?? null,
    avatarAlt: row.avatar_alt ?? null,
    avatarBlurhash: row.avatar_blurhash ?? null,
    avatarDominantColor: row.avatar_dominant_color ?? null,
    websiteUrl: row.website_url,
    userId: row.user_id,
    isGuest: row.is_guest === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    locale: row.locale,
    translationGroup: row.translation_group,
    customFields: {},
  };
}

const BYLINE_SELECT = `cb.content_id AS content_id, cb.sort_order AS sort_order,
            cb.role_label AS role_label,
            b.id AS id, b.slug AS slug, b.display_name AS display_name,
            b.bio AS bio, b.avatar_media_id AS avatar_media_id,
            m.storage_key AS avatar_storage_key, m.alt AS avatar_alt,
            m.blurhash AS avatar_blurhash, m.dominant_color AS avatar_dominant_color,
            b.website_url AS website_url, b.user_id AS user_id,
            b.is_guest AS is_guest, b.created_at AS created_at,
            b.updated_at AS updated_at, b.locale AS locale,
            b.translation_group AS translation_group`;

function preferLocale(
  rows: Record<string, unknown>[],
  locale: unknown,
): Record<string, unknown>[] {
  if (locale === null || locale === undefined) return rows;
  // EmDash filters credits with localeMatches before preferLocalizedRows, so a
  // translation group with no row for the entry's locale yields no credit.
  return rows.filter((row) => row.locale === locale);
}

async function hydrateWritingBylines(db: D1Database, items: WritingItem[]): Promise<void> {
  if (items.length === 0) return;
  const ids = items.map((item) => String(item.id));
  const placeholders = ids.map(() => '?').join(',');
  const credits = await query(
    db,
    `SELECT ${BYLINE_SELECT}
       FROM _emdash_content_bylines cb
      INNER JOIN _emdash_bylines b ON b.translation_group = cb.byline_id
       LEFT JOIN media m ON m.id = b.avatar_media_id
      WHERE cb.collection_slug = ? AND cb.content_id IN (${placeholders})
      ORDER BY cb.sort_order ASC, b.locale ASC, b.id ASC`,
    [WRITING_COLLECTION, ...ids],
  );

  const creditsByItem = new Map<string, Record<string, unknown>[]>();
  for (const row of credits) {
    const key = String(row.content_id);
    const list = creditsByItem.get(key);
    if (list) list.push(row);
    else creditsByItem.set(key, [row]);
  }

  // Author-linked inferred bylines, only needed when there are no explicit
  // credits for the entry's locale and no primary byline.
  const inferCandidates = items.filter(
    (item) =>
      preferLocale(creditsByItem.get(String(item.id)) ?? [], item.locale).length === 0 &&
      item.primaryBylineId === null &&
      typeof item.authorId === 'string' &&
      item.authorId.length > 0,
  );
  const inferredByAuthor = new Map<string, JsonObject>();
  if (inferCandidates.length > 0) {
    const authorIds = [...new Set(inferCandidates.map((item) => String(item.authorId)))];
    const authorPlaceholders = authorIds.map(() => '?').join(',');
    const authorRows = await query(
      db,
      `SELECT b.id AS id, b.slug AS slug, b.display_name AS display_name,
              b.bio AS bio, b.avatar_media_id AS avatar_media_id,
              m.storage_key AS avatar_storage_key, m.alt AS avatar_alt,
              m.blurhash AS avatar_blurhash, m.dominant_color AS avatar_dominant_color,
              b.website_url AS website_url, b.user_id AS user_id,
              b.is_guest AS is_guest, b.created_at AS created_at,
              b.updated_at AS updated_at, b.locale AS locale,
              b.translation_group AS translation_group
         FROM _emdash_bylines b
         LEFT JOIN media m ON m.id = b.avatar_media_id
        WHERE b.user_id IN (${authorPlaceholders})
        ORDER BY b.locale ASC, b.id ASC`,
      authorIds,
    );
    for (const row of authorRows) {
      const key = String(row.user_id);
      if (!inferredByAuthor.has(key)) inferredByAuthor.set(key, rowToByline(row));
    }
  }

  for (const item of items) {
    const rows = creditsByItem.get(String(item.id)) ?? [];
    const localized = preferLocale(rows, item.locale);
    if (localized.length > 0) {
      const bylines = localized.map((row) => ({
        byline: rowToByline(row),
        sortOrder: row.sort_order,
        roleLabel: row.role_label,
        source: 'explicit',
      }));
      item.bylines = bylines;
      item.byline = bylines[0]?.byline ?? null;
      continue;
    }
    const inferred = typeof item.authorId === 'string' ? inferredByAuthor.get(item.authorId) : undefined;
    if (inferred) {
      item.bylines = [{ byline: inferred, sortOrder: 0, roleLabel: null, source: 'inferred' }];
      item.byline = inferred;
    } else {
      item.bylines = [];
      item.byline = null;
    }
  }
}

function maybeMergeDraftRevisions(items: WritingItem[]): WritingItem[] {
  return items.filter(
    (item) =>
      item.status !== 'published' &&
      item.liveRevisionId === null &&
      typeof item.draftRevisionId === 'string' &&
      item.draftRevisionId.length > 0,
  );
}

/**
 * A date/datetime without an explicit offset. EmDash normalises these against
 * the collection timezone when it reads revisions; the fast path does not
 * carry that timezone logic, so it declines and lets EmDash answer instead.
 */
const NAIVE_DATETIME_PATTERN =
  /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)?$/;

/**
 * Merges staged revision data into unpublished drafts. Returns false when a
 * revision needs EmDash's datetime normalisation (caller falls back).
 */
async function mergeDraftRevisions(
  db: D1Database,
  pending: WritingItem[],
): Promise<boolean> {
  if (pending.length === 0) return true;
  const revisionIds = [...new Set(pending.map((item) => String(item.draftRevisionId)))];
  const placeholders = revisionIds.map(() => '?').join(',');
  const rows = await query(
    db,
    `SELECT id, entry_id, data FROM revisions
      WHERE collection = ? AND id IN (${placeholders})`,
    [WRITING_COLLECTION, ...revisionIds],
  );
  const byId = new Map(rows.map((row) => [String(row.id), row]));
  for (const item of pending) {
    const revision = byId.get(String(item.draftRevisionId));
    if (!revision || revision.entry_id !== item.id) continue;
    let parsed: unknown;
    try {
      parsed = JSON.parse(String(revision.data));
    } catch {
      return false;
    }
    if (!isRecord(parsed)) return false;
    const fields = Object.fromEntries(
      Object.entries(parsed).filter(([key]) => !key.startsWith('_')),
    );
    for (const value of Object.values(fields)) {
      if (typeof value === 'string' && NAIVE_DATETIME_PATTERN.test(value)) return false;
    }
    item.data = { ...item.data, ...fields };
  }
  return true;
}

interface ContentListArgs {
  collection?: unknown;
  status?: unknown;
  limit?: unknown;
  cursor?: unknown;
  orderBy?: unknown;
  order?: unknown;
  locale?: unknown;
  markdown?: unknown;
}

async function listWritingContent(
  db: D1Database,
  auth: AuthenticatedToken,
  args: ContentListArgs,
): Promise<{ items: WritingItem[]; nextCursor?: string; total: number } | null> {
  if (args.collection !== WRITING_COLLECTION) return null;
  // Locale and markdown conversion are not used by the read-only pollers;
  // keep the full EmDash path for them.
  if (args.locale !== undefined) return null;
  if (args.markdown === true) return null;
  if (args.markdown !== undefined && args.markdown !== false) return null;

  let status: string | undefined;
  if (auth.canReadDrafts) {
    if (args.status !== undefined) {
      if (args.status !== 'draft' && args.status !== 'published' && args.status !== 'scheduled') {
        return null;
      }
      status = args.status;
    }
  } else {
    // EmDash forces published for callers without content:read_drafts.
    status = 'published';
  }

  const limit = args.limit === undefined ? 50 : args.limit;
  if (!Number.isSafeInteger(limit) || (limit as number) < 1 || (limit as number) > 100) return null;

  const orderBy = args.orderBy === undefined ? 'createdAt' : args.orderBy;
  if (typeof orderBy !== 'string') return null;
  const orderColumn = ORDER_COLUMNS[orderBy];
  if (!orderColumn) return null;

  const order = args.order === undefined ? 'desc' : args.order;
  if (order !== 'asc' && order !== 'desc') return null;
  const direction = order === 'asc' ? 'ASC' : 'DESC';
  const comparison = direction === 'ASC' ? '>' : '<';

  let cursorValue: string | number | null = null;
  let cursorId = '';
  let hasCursor = false;
  if (args.cursor !== undefined) {
    if (
      typeof args.cursor !== 'string' ||
      args.cursor.length === 0 ||
      args.cursor.length > MAX_CURSOR_LENGTH
    ) {
      return null;
    }
    const decoded = decodeOrderCursor(args.cursor);
    if (!decoded) return null;
    cursorId = decoded.id;
    if (NON_NULL_ORDER_COLUMNS.has(orderColumn)) {
      cursorValue = decoded.orderValue;
    } else {
      const nullable = decodeNullableCursorValue(decoded.orderValue, orderBy);
      if (!nullable.ok) return null;
      cursorValue = nullable.value;
    }
    hasCursor = true;
  }

  const baseWhere = ['deleted_at IS NULL'];
  const baseBindings: unknown[] = [];
  if (status !== undefined) {
    baseWhere.push('status = ?');
    baseBindings.push(status);
  }

  const where = [...baseWhere];
  const bindings = [...baseBindings];
  if (hasCursor) {
    if (NON_NULL_ORDER_COLUMNS.has(orderColumn)) {
      where.push(`(${orderColumn} ${comparison} ? OR (${orderColumn} = ? AND id ${comparison} ?))`);
      bindings.push(cursorValue, cursorValue, cursorId);
    } else {
      const nullsFirst = orderColumn === 'published_at' ? direction === 'DESC' : direction === 'ASC';
      if (cursorValue === null) {
        where.push(
          nullsFirst
            ? `(${orderColumn} IS NOT NULL OR id ${comparison} ?)`
            : `(${orderColumn} IS NULL AND id ${comparison} ?)`,
        );
        bindings.push(cursorId);
      } else {
        const past = `(${orderColumn}, id) ${comparison} (?, ?)`;
        where.push(nullsFirst ? `(${past} OR ${orderColumn} IS NULL)` : `(${past})`);
        bindings.push(cursorValue, cursorId);
      }
    }
  }

  let orderBySql: string;
  if (orderColumn === 'published_at') {
    orderBySql = `published_at ${direction} ${direction === 'DESC' ? 'NULLS FIRST' : 'NULLS LAST'}`;
  } else {
    orderBySql = `${orderColumn} ${direction}`;
  }

  const listSql = `SELECT * FROM ec_writing WHERE ${where.join(' AND ')} ORDER BY ${orderBySql}, id ${direction} LIMIT ?`;
  const countSql = `SELECT COUNT(*) AS count FROM ec_writing WHERE ${baseWhere.join(' AND ')}`;

  const [rows, countRows] = await Promise.all([
    query(db, listSql, [...bindings, (limit as number) + 1]),
    query<{ count: number }>(db, countSql, baseBindings),
  ]);

  const total = Number(countRows[0]?.count ?? 0);
  const hasMore = rows.length > (limit as number);
  const pageRows = rows.slice(0, limit as number);
  const items = pageRows.map(mapWritingRow);

  const pending = maybeMergeDraftRevisions(items);
  if (!(await mergeDraftRevisions(db, pending))) return null;
  await hydrateWritingBylines(db, items);

  if (!auth.canReadDrafts) {
    // EmDash's toPublishedView strips these from every list item.
    for (const item of items) {
      delete (item as unknown as JsonObject).draftRevisionId;
      delete (item as unknown as JsonObject).version;
    }
  }

  const result: { items: WritingItem[]; nextCursor?: string; total: number } = { items, total };
  if (hasMore && items.length > 0) {
    const last = pageRows[pageRows.length - 1]!;
    const lastValue = last[orderColumn];
    if (NON_NULL_ORDER_COLUMNS.has(orderColumn)) {
      result.nextCursor = encodeOrderCursor(String(lastValue ?? ''), String(last.id));
    } else {
      result.nextCursor = encodeNullableOrderCursor(orderBy, lastValue ?? null, String(last.id));
    }
  }
  // Match EmDash's key order: items, nextCursor (when present), total.
  return result.nextCursor === undefined
    ? { items: result.items, total: result.total }
    : { items: result.items, nextCursor: result.nextCursor, total: result.total };
}

function baseHeaders(): Headers {
  const headers = new Headers();
  headers.set('Cache-Control', 'private, no-store');
  headers.set('Cloudflare-CDN-Cache-Control', 'no-store');
  headers.set('Content-Security-Policy', MCP_CONTENT_SECURITY_POLICY);
  headers.set('X-Frame-Options', 'DENY');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  return headers;
}

export function mcpSseResponse(id: unknown, result: unknown): Response {
  const headers = baseHeaders();
  headers.set('Content-Type', 'text/event-stream');
  headers.set('X-Accel-Buffering', 'no');
  const body = `event: message\ndata: ${JSON.stringify({ result, jsonrpc: '2.0', id })}\n\n`;
  // Stream the body like the MCP SDK transport does, so the response keeps
  // chunked transfer semantics instead of a fixed Content-Length.
  const bytes = new TextEncoder().encode(body);
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(bytes);
      controller.close();
    },
  });
  return new Response(stream, { status: 200, headers });
}

export function mcpEmptyResponse(): Response {
  return new Response(null, { status: 202, headers: baseHeaders() });
}

export function initializeResult(): JsonObject {
  return {
    protocolVersion: MCP_PROTOCOL_VERSION,
    capabilities: { logging: {}, tools: { listChanged: true } },
    serverInfo: { name: 'emdash', version: '0.1.0' },
  };
}

/**
 * Returns a response when the request is a safe read-only EmDash MCP call
 * that was answered directly from D1, or null to let EmDash handle it.
 */
export async function handleMcpFastPath(
  request: Request,
  db: D1Database,
  options: McpFastPathOptions = {},
): Promise<Response | null> {
  if (request.method !== 'POST') return null;
  let url: URL;
  try {
    url = new URL(request.url);
  } catch {
    return null;
  }
  if (url.pathname !== EMDASH_MCP_PATH) return null;

  const authorization = request.headers.get('authorization') ?? '';
  if (!authorization.startsWith('Bearer ')) return null;
  const token = authorization.slice('Bearer '.length).trim();
  if (!token.startsWith('ec_pat_')) return null;

  const contentType = (request.headers.get('content-type') ?? '').toLowerCase();
  if (!contentType.includes('application/json')) return null;
  const accept = (request.headers.get('accept') ?? '').toLowerCase();
  if (!accept.includes('application/json') || !accept.includes('text/event-stream')) return null;

  let raw: string;
  try {
    raw = await request.clone().text();
  } catch {
    return null;
  }
  if (raw.length === 0 || raw.length > MAX_FAST_PATH_BODY_CHARS) return null;

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(payload) || payload.jsonrpc !== '2.0') return null;

  const method = payload.method;
  let kind: 'initialize' | 'initialized' | 'content_list';
  let listArgs: ContentListArgs | null = null;
  if (method === 'initialize') {
    const params = isRecord(payload.params) ? payload.params : {};
    if (params.protocolVersion !== MCP_PROTOCOL_VERSION) return null;
    kind = 'initialize';
  } else if (method === 'notifications/initialized') {
    kind = 'initialized';
  } else if (method === 'tools/call') {
    const params = isRecord(payload.params) ? payload.params : {};
    if (params.name !== 'content_list') return null;
    if (!isRecord(params.arguments)) return null;
    listArgs = params.arguments as ContentListArgs;
    kind = 'content_list';
  } else {
    return null;
  }

  try {
    const auth = await authenticatePat(db, token, options);
    if (!auth) return null;

    if (kind === 'initialize') return mcpSseResponse(payload.id, initializeResult());
    if (kind === 'initialized') return mcpEmptyResponse();

    const data = await listWritingContent(db, auth, listArgs!);
    if (!data) return null;
    return mcpSseResponse(payload.id, {
      content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
    });
  } catch (error) {
    // Any problem (including a transient D1 error) falls back to the
    // unmodified EmDash path so behaviour and error handling stay identical.
    console.error('[emdash-mcp-fast-path] falling back to EmDash:', error);
    return null;
  }
}
