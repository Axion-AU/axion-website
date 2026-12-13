import type { Post } from './types';
import whatGoesWrong from './posts/what-goes-wrong-in-ai-built-code';
import aiAppSlow from './posts/ai-app-slow-after-launch';
import productionReadiness from './posts/vibe-coded-app-production-readiness-checklist';
import workedEvidence from './posts/slopcheck-worked-codebase-evidence';
import firstExternalContributions from './posts/first-external-contributions';
import effectiveSmallBusinessSite from './posts/what-makes-an-effective-small-business-website';

// New posts are added here. One import per post, sorted newest first below.
export const posts: Post[] = [
  firstExternalContributions,
  effectiveSmallBusinessSite,
  whatGoesWrong,
  aiAppSlow,
  productionReadiness,
  workedEvidence,
].sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1));

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

export type { Post, Block } from './types';
