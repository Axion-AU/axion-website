// Collect a CMS cursor sequence without silently dropping content at a page cap.
// The caller may request a bounded list; a repeated cursor fails closed.
export async function collectCursorPages<T>(
  fetchPage: (cursor: string | undefined, limit: number) => Promise<{
    items: readonly T[];
    nextCursor?: string | null;
  }>,
  limit?: number,
): Promise<T[]> {
  if (limit !== undefined && (!Number.isSafeInteger(limit) || limit < 1)) {
    throw new Error('Invalid content limit');
  }
  const items: T[] = [];
  const seen = new Set<string>();
  let cursor: string | undefined;
  do {
    const size = limit === undefined ? 100 : Math.min(100, limit - items.length);
    if (size === 0) break;
    const page = await fetchPage(cursor, size);
    items.push(...page.items);
    if (!page.nextCursor || (limit !== undefined && items.length >= limit)) break;
    if (seen.has(page.nextCursor)) throw new Error('CMS pagination returned a repeated cursor');
    seen.add(page.nextCursor);
    cursor = page.nextCursor;
  } while (true);
  return limit === undefined ? items : items.slice(0, limit);
}
