import { defineLiveCollection } from 'astro:content';
import { emdashLoader } from 'emdash/runtime';

// EmDash live collections: content is queried at request time from D1 via
// getEmDashCollection()/getEmDashEntry() (emdash/runtime), defaulting to
// published entries only. File-based collections in src/content.config.ts
// (work case studies) continue to coexist unchanged.
export const collections = {
  _emdash: defineLiveCollection({ loader: emdashLoader() }),
};
