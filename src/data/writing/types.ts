export type ImageAsset = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'quote'; text: string }
  | { type: 'code'; text: string }
  | { type: 'callout'; label: string; text: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | {
      type: 'compare';
      title: string;
      tag: string;
      beforeNote: string;
      afterNote: string;
      beforeHref: string;
      afterHref: string;
      desktopBefore: ImageAsset;
      desktopAfter: ImageAsset;
      mobileBefore?: ImageAsset;
      mobileAfter?: ImageAsset;
    };

export type FaqItem = {
  question: string;
  answer: string;
};

export type Post = {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: string;
  readingMinutes: number;
  /** The search query this page is written to answer. Kept in the file so the intent cannot drift. */
  targetQuery: string;
  ogImage?: string;
  faq?: {
    heading: string;
    headingId: string;
    intro: string;
    items: FaqItem[];
  };
  blocks: Block[];
};
