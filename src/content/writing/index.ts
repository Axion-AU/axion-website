import type { Post } from './types';
import whatGoesWrong from './posts/what-goes-wrong-in-ai-built-code';

// New posts are added here. One import per post, sorted newest first below.
export const posts: Post[] = [whatGoesWrong].sort((a, b) => (a.date < b.date ? 1 : -1));

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

export type { Post, Block } from './types';
