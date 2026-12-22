import { directRows, rowToEntry } from './emdash-direct.ts';
import { entryToWritingSummary, sortWritingPosts } from './writing-view-model.ts';
import type { EntryLike } from './writing-view-model.ts';

// Only fields consumed by public listings, feeds, related articles and sitemap.
// In particular, FAQ, commercial metadata and article bodies are detail-only.
export async function listPublicWritingPosts(options?: { limit?: number }, readRows: typeof directRows = directRows) {
  const limit = options?.limit;
  if (limit !== undefined && (!Number.isSafeInteger(limit) || limit < 1)) {
    throw new Error('Invalid writing limit');
  }
  const rows = await readRows(
    `SELECT id, slug, created_at, published_at,
            title, description, category, date, reading_minutes
       FROM ec_writing
      WHERE status = 'published' AND deleted_at IS NULL
      ORDER BY date DESC, published_at DESC, id ASC${limit === undefined ? '' : ' LIMIT ?'}`,
    limit === undefined ? [] : [limit],
  );
  const posts = sortWritingPosts(
    rows.map((row) => entryToWritingSummary(rowToEntry(row, []) as unknown as EntryLike)),
  );
  return { posts, cacheHint: { tags: ['writing'] } };
}

