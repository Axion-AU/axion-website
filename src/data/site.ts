export const site = {
  name: 'Axion',
  legalName: 'Axion Ventures',
  url: 'https://axionventures.com.au',
  description:
    'Axion Ventures is an independent Australian venture studio and software engineering practice in Melbourne. We build profitable businesses and dependable software around shared prosperity.',
  email: 'hello@axionventures.com.au',
  location: 'Melbourne, Australia',
  abn: '31 279 957 127',
  socials: [
    { label: 'GitHub', href: 'https://github.com/axion-au' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/axion-ventures-au' },
  ],
} as const;

export const navigation = [
  { label: 'Assessments', href: '/assess' },
  { label: 'Services', href: '/services' },
  { label: 'Work', href: '/work' },
  { label: 'Ventures', href: '/ventures' },
  { label: 'About', href: '/about' },
] as const;

export const availability = {
  label: 'Available for assessments and projects',
  detail: 'Fixed-scope assessments from A$490',
} as const;

export type Principle = {
  number: string;
  slug: string;
  title: string;
  body: string;
};

export const principles: Principle[] = [
  {
    number: '01',
    slug: 'equity-of-humanity',
    title: 'Equity of Humanity',
    body: 'Everyone deserves dignity, fairness and meaningful opportunity. We look at who benefits, who bears the cost and whether a business improves material conditions for the people it depends on.',
  },
  {
    number: '02',
    slug: 'personal-liberty',
    title: 'Personal Liberty',
    body: 'People should control their decisions, information and resources. We favour clear terms, usable exports and designs that let people leave or change their minds.',
  },
  {
    number: '03',
    slug: 'evidentiary-allegiance',
    title: 'Evidentiary Allegiance',
    body: 'We test assumptions, separate evidence from intent and correct mistakes. When the evidence goes the other way, we change course or stop.',
  },
  {
    number: '04',
    slug: 'calibrated-effort',
    title: 'Calibrated Effort',
    body: 'We match the effort to the problem. We reuse existing tools where they work, start with the simplest useful test and build only what is missing.',
  },
];

export const operatingModel = [
  {
    number: '01',
    title: 'Find a problem worth solving',
    detail: 'Look for everyday systems where people put up with broken tools or misaligned incentives.',
  },
  {
    number: '02',
    title: 'Improve conditions for the people affected',
    detail: 'Give customers, workers and communities real control over their data and choices.',
  },
  {
    number: '03',
    title: 'Earn from created value',
    detail: 'Build sustainable margins where revenue rises when customers and workers do better.',
  },
  {
    number: '04',
    title: 'Reinvest in better work',
    detail: 'Use studio returns to buy time, pay contributors fairly and fund harder problems.',
  },
] as const;
