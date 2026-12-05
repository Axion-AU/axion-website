export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'quote'; text: string }
  | { type: 'code'; text: string };

export type Post = {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: string;
  readingMinutes: number;
  /** The search query this page is written to answer. Kept in the file so the intent cannot drift. */
  targetQuery: string;
  blocks: Block[];
};
