import { getEmDashCollection, getEmDashEntry, getRequestContext } from 'emdash';
import { directRows, rowToEntry } from './emdash-direct.ts';
import { collectCursorPages } from './collect-cursor-pages.ts';
import { listPublicWritingPosts } from './emdash-public-writing.ts';
import { entryToWritingSummary, entryToWritingPost, sortWritingPosts } from './writing-view-model.ts';
import type { EntryLike } from './writing-view-model.ts';

export { entryToWritingSummary, entryToWritingPost, sortWritingPosts } from './writing-view-model.ts';
export type { WritingFaqItem, WritingPost, WritingPostSummary } from './writing-view-model.ts';

export async function listWritingPosts(options?: { limit?: number }) {
  if (!getRequestContext()) return listPublicWritingPosts(options);
  // Authenticated/preview reads retain the official query layer. Traverse all
  // cursor pages for discovery callers; stop only for an explicit caller limit.
  const entries = await collectCursorPages<EntryLike>(async (cursor, limit) => {
    const { entries, error, nextCursor } = await getEmDashCollection('writing', {
      limit,
      cursor,
      orderBy: { published_at: 'desc' },
    });
    if (error) throw error;
    return { items: (entries ?? []) as unknown as EntryLike[], nextCursor };
  }, options?.limit);
  return {
    posts: sortWritingPosts(entries.map(entryToWritingSummary)),
    cacheHint: { tags: ['writing'] },
  };
}

export async function getWritingPost(slug: string) {
  if (!getRequestContext()) {
    const rows = await directRows(
      `SELECT id, slug, status, created_at, updated_at, published_at,
              title, description, category, date, reading_minutes,
              target_query, og_image, faq_heading, faq_heading_id,
              faq_intro, faq_items, body, commercial_objective
         FROM ec_writing
        WHERE slug = ? AND status = 'published' AND deleted_at IS NULL
        LIMIT 1`,
      [slug],
    );
    const row = rows[0];
    return {
      post: row
        ? entryToWritingPost(rowToEntry(row, ['faq_items', 'body']) as unknown as EntryLike)
        : null,
      cacheHint: { tags: ['writing'] },
    };
  }
  const { entry, error, cacheHint } = await getEmDashEntry('writing', slug);
  if (error) throw error;
  return { post: entry ? entryToWritingPost(entry as unknown as EntryLike) : null, cacheHint };
}
