/**
 * Small, read-only D1 path for anonymous public pages.
 *
 * EmDash's request middleware initialises the runtime and prefetches CMS
 * layout data on every anonymous request. On Workers Free that fixed cost is
 * already around or above the 10 ms CPU budget (T-136). The public marketing
 * site does not use EmDash layouts or widgets, so anonymous reads go straight
 * to the published rows with an explicit column list instead. Preview and
 * editor requests still run the EmDash middleware and use the CMS query API.
 *
 * EmDash 1.8 has no field projection in getEmDashCollection (upstream #3203),
 * so selecting columns here also avoids reading every Portable Text body for
 * listing consumers.
 */
export interface DirectEntryLike {
  id?: unknown;
  slug?: unknown;
  publishedAt?: unknown;
  updatedAt?: unknown;
  createdAt?: unknown;
  data?: Record<string, unknown>;
}

function stringOrUndefined(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

export function parseJsonArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string' || value.trim() === '') return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Shape a D1 row like the Astro content entry EmDash returns. */
export function rowToEntry(
  row: Record<string, unknown>,
  jsonArrayFields: string[],
): DirectEntryLike {
  const data: Record<string, unknown> = { ...row };
  for (const field of jsonArrayFields) data[field] = parseJsonArray(row[field]);
  return {
    id: row.id,
    slug: row.slug,
    publishedAt: stringOrUndefined(row.published_at),
    updatedAt: stringOrUndefined(row.updated_at),
    createdAt: stringOrUndefined(row.created_at),
    data,
  };
}

export async function directDb(): Promise<D1Database> {
  const { env } = await import('cloudflare:workers');
  const db = (env as unknown as { DB?: D1Database }).DB;
  if (!db) throw new Error('D1 binding DB is unavailable');
  return db;
}

export async function directRows(
  sql: string,
  bindings: unknown[],
): Promise<Record<string, unknown>[]> {
  const db = await directDb();
  const statement = db.prepare(sql);
  const result = bindings.length > 0 ? await statement.bind(...bindings).all() : await statement.all();
  return (result.results ?? []) as unknown as Record<string, unknown>[];
}
