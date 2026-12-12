export const site = {
  name: 'Axion',
  legalName: 'Axion Ventures',
  url: 'https://axionventures.com.au',
  description:
    'Axion Ventures is a Melbourne engineering partner and purpose-led venture studio offering On-call Forward Deployed Engineering and SlopCheck software assessments.',
  email: 'hello@axionventures.com.au',
  location: 'Melbourne, Australia',
  abn: '31 279 957 127',
  socials: [
    { label: 'GitHub', href: 'https://github.com/axion-au' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/axion-ventures-au' },
  ],
} as const;

export const slopcheck = {
  url: 'https://slopcheck.axionventures.com.au',
  reportUrl: 'https://slopcheck.axionventures.com.au/report/',
  ciUrl: 'https://slopcheck.axionventures.com.au/ci/',
} as const;

export const navigation = [
  { label: 'Engineering', href: '/services' },
  { label: 'SlopCheck', href: '/slopcheck' },
  { label: 'SLC', href: '/slc' },
  { label: 'Work', href: '/work' },
  { label: 'About', href: '/about' },
] as const;

export const footerNavigation = [
  { label: 'Engineering', href: '/services' },
  { label: 'SlopCheck', href: '/slopcheck' },
  { label: 'SLC', href: '/slc' },
  { label: 'Assessments', href: '/assess' },
  { label: 'Tender check', href: '/tender-check' },
  { label: 'Axion Assure', href: '/assure' },
  { label: 'Tools', href: '/tools' },
  { label: 'Work', href: '/work' },
  { label: 'Writing', href: '/writing' },
  { label: 'Ventures', href: '/ventures' },
  { label: 'About', href: '/about' },
] as const;

export const availability = {
  label: 'Available for On-call FDE and SlopCheck',
  detail: 'Replies within two business days',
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
