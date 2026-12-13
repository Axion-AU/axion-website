export const site = {
  name: 'Axion',
  legalName: 'Axion Ventures',
  url: 'https://axionventures.com.au',
  description:
    'Axion Ventures is a Melbourne software engineering studio and assurance practice offering On-call Forward Deployed Engineering, AI prototype rescue, and Axion Assure.',
  email: 'hello@axionventures.com.au',
  location: 'Melbourne, Australia',
  abn: '31 279 957 127',
  socials: [
    { label: 'GitHub', href: 'https://github.com/axion-au' },
    { label: 'LinkedIn', href: 'https://au.linkedin.com/company/axionventures-au' },
  ],
} as const;

export const slopcheck = {
  url: 'https://slopcheck.axionventures.com.au',
  reportUrl: 'https://slopcheck.axionventures.com.au/report/',
  ciUrl: 'https://slopcheck.axionventures.com.au/ci/',
} as const;

export type NavItem = {
  label: string;
  footerLabel?: string;
  href: string;
  description: string;
  external?: boolean;
  showInFooter?: boolean;
};

export type NavGroup = {
  heading: string;
  items: readonly NavItem[];
};

export type NavSection = {
  id: 'engineering' | 'assure' | 'ventures' | 'company';
  label: string;
  href: string;
  overviewLabel: string;
  tier: 'commercial' | 'informational';
  accent: 'cobalt' | 'orange' | 'neutral';
  summary: string;
  matchPrefixes: readonly string[];
  groups: readonly NavGroup[];
};

export const navSections: readonly NavSection[] = [
  {
    id: 'engineering',
    label: 'Engineering',
    href: '/services',
    overviewLabel: 'All engineering services',
    tier: 'commercial',
    accent: 'cobalt',
    summary:
      'Senior software engineering from Melbourne. Fractional technical leadership, AI prototype rescue, and independent codebase assessments across Australia.',
    matchPrefixes: ['/services', '/prototype-rescue', '/slc', '/assess', '/work', '/tools'],
    groups: [
      {
        heading: 'Services',
        items: [
          {
            label: 'On-call Forward Deployed Engineering',
            footerLabel: 'On-call Engineering',
            href: '/services',
            description:
              'Fractional engineering partner to scope, build, harden, and maintain production software.',
          },
          {
            label: 'AI Prototype Rescue Sprint',
            footerLabel: 'AI Prototype Rescue',
            href: '/prototype-rescue',
            description:
              'Fixed-scope A$2,490 five-day sprint to turn one broken AI-built workflow into working software.',
          },
          {
            label: 'Simple, Lovable, Complete (SLC)',
            footerLabel: 'Simple, Lovable, Complete',
            href: '/slc',
            description:
              'Cut unnecessary scope from AI-generated software, tidy the user experience and finish the journeys that matter.',
          },
          {
            label: 'Fixed-Fee Technical Assessments',
            footerLabel: 'Fixed-Fee Assessments',
            href: '/assess',
            description:
              'Independent A$490 engineering second opinion and A$9,900 platform discovery before you fund a build.',
          },
        ],
      },
      {
        heading: 'Proof & tools',
        items: [
          {
            label: 'Selected Engineering Work',
            footerLabel: 'Selected Work',
            href: '/work',
            description:
              'Production case studies including Fusion Engage and Fusion Signal with documented architecture.',
          },
          {
            label: 'Repair, Refactor or Rebuild Tool',
            footerLabel: 'Repair or Rebuild Tool',
            href: '/tools/repair-or-rebuild',
            description:
              'Free six-question diagnostic to weigh targeted repair, refactoring, or a staged rebuild.',
          },
        ],
      },
    ],
  },
  {
    id: 'assure',
    label: 'Axion Assure',
    href: '/assure',
    overviewLabel: 'Explore Axion Assure',
    tier: 'commercial',
    accent: 'orange',
    summary:
      'Independent verification for AI-built software, tender claims, and agent outputs. Evidence before you ship, sign, or submit.',
    matchPrefixes: ['/assure', '/slopcheck', '/tender-check', '/mergegate'],
    groups: [
      {
        heading: 'Products & services',
        items: [
          {
            label: 'SlopCheck',
            footerLabel: 'SlopCheck Code Audit',
            href: '/slopcheck',
            description:
              'AI-generated code audit and web app quality scanner. Free in-browser scan or A$79 whole-repository report.',
          },
          {
            label: 'Tender Check',
            footerLabel: 'Tender & Grant Claim Check',
            href: '/tender-check',
            description:
              'Australian tender and grant claim verification against your source documents. A$490 in three days.',
          },
          {
            label: 'MergeGate Audit',
            footerLabel: 'MergeGate Audit',
            href: '/mergegate',
            description:
              'Checks whether your GitHub required checks can actually run and block a merge. Five free audits until 26 December 2026.',
          },
          {
            label: 'Bundlebound',
            footerLabel: 'Bundlebound',
            href: 'https://github.com/Axion-AU/bundlebound',
            description:
              'Open-source CI verification that quotes, figures, dates, and links in agent reports match declared sources.',
            external: true,
          },
          {
            label: 'QuarantineCheck',
            footerLabel: 'QuarantineCheck',
            href: 'https://github.com/Axion-AU/quarantinecheck',
            description:
              'Open-source flaky-test quarantine for CI, with an owner, reason and expiry date for each quarantined test.',
            external: true,
          },
        ],
      },
      {
        heading: 'Combined pass',
        items: [
          {
            label: 'Launch-Readiness Pass',
            footerLabel: 'Launch-Readiness Pass',
            href: '/assure#launch-readiness',
            description:
              'Fixed-fee A$990 combined codebase and document claim check with one prioritised action list.',
          },
        ],
      },
    ],
  },
  {
    id: 'ventures',
    label: 'Ventures',
    href: '/ventures',
    overviewLabel: 'Explore studio ventures',
    tier: 'informational',
    accent: 'neutral',
    summary:
      'Independent software ventures built alongside client engineering, designed so customer outcomes and commercial sustainability align.',
    matchPrefixes: ['/ventures'],
    groups: [
      {
        heading: 'Live & in progress',
        items: [
          {
            label: 'Transport Inequality Engine',
            href: '/ventures/tie',
            description:
              'Live Melbourne public transport accessibility scoring engine built on the full PTV GTFS dataset.',
          },
          {
            label: 'Nexus',
            href: '/ventures/nexus',
            description:
              'In-progress shared financial planning and saving workspace for individuals and couples.',
          },
          {
            label: 'Zetto',
            href: '/ventures/zetto',
            description:
              'In-progress Japanese language learning built around reading, writing, and active speech.',
          },
          {
            label: 'Forge',
            href: '/ventures/forge',
            description:
              'In development.',
            showInFooter: false,
          },
        ],
      },
      {
        heading: 'Archive',
        items: [
          {
            label: 'Earlier Studio Projects',
            footerLabel: 'Earlier Projects',
            href: '/work/archive',
            description:
              'Archived prototypes and historical software builds kept on record.',
          },
        ],
      },
    ],
  },
  {
    id: 'company',
    label: 'Company',
    href: '/about',
    overviewLabel: 'About Axion',
    tier: 'informational',
    accent: 'neutral',
    summary:
      'An independent software engineering studio and venture builder based in Melbourne, Australia.',
    matchPrefixes: ['/about', '/writing', '/policies', '/careers', '/contributors'],
    groups: [
      {
        heading: 'Studio & notes',
        items: [
          {
            label: 'About Axion',
            href: '/about',
            description:
              'How we work, our operating principles, and the engineering background behind the studio.',
          },
          {
            label: 'Careers',
            href: '/careers',
            description:
              'Working culture, hiring status, contracting, student placements, and expressions of interest.',
          },
          {
            label: 'Axion Contributors',
            href: '/contributors',
            description:
              'Voluntary open-source verification tools, open research replication, and community guidelines.',
          },
          {
            label: 'Engineering Writing',
            href: '/writing',
            description:
              'Evidence-backed notes on AI-built software faults, production readiness, and maintenance cost.',
          },
          {
            label: 'Decision Tools',
            href: '/tools',
            description:
              'Free browser-based tools for software founders and engineering teams.',
          },
        ],
      },
      {
        heading: 'Governance',
        items: [
          {
            label: 'Public Policies',
            href: '/policies',
            description:
              'Operating commitments covering commercial terms, security, AI disclosure, and privacy.',
          },
          {
            label: 'Contact',
            href: '/contact',
            description:
              'Start a project brief or email our Melbourne engineering team directly.',
          },
        ],
      },
    ],
  },
] as const;

export const navigation = navSections.map(({ label, href }) => ({ label, href }));

export const footerNavigation = navSections.flatMap((section) =>
  section.groups.flatMap((group) =>
    group.items
      .filter((item) => item.showInFooter !== false && !item.external)
      .map((item) => ({ label: item.footerLabel ?? item.label, href: item.href }))
  )
);

export const availability = {
  label: 'Available for Engineering and Axion Assure enquiries',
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
    title: 'Evidence first',
    body: 'We test assumptions, separate evidence from intent and correct mistakes. When the evidence goes the other way, we change course or stop.',
  },
  {
    number: '04',
    slug: 'calibrated-effort',
    title: 'Effort matched to the problem',
    body: 'We match the effort to the problem. We reuse existing tools where they work, start with the simplest useful test and build only what is missing.',
  },
];
