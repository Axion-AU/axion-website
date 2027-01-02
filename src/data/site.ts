export const site = {
  name: 'Axion',
  legalName: 'Axion Ventures',
  url: 'https://axionventures.com.au',
  description:
    'Melbourne software engineering studio and independent code verification practice. We scope, build, rescue, and maintain production software across Australia.',
  email: 'hello@axionventures.com.au',
  location: 'Melbourne, Australia',
  abn: '31 279 957 127',
  socials: [
    { label: 'GitHub', href: 'https://github.com/Axion-AU' },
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
      'Senior software engineering from Melbourne. Fractional technical leadership, AI prototype rescue, and fixed-fee technical assessments across Australia.',
    matchPrefixes: ['/services', '/prototype-rescue', '/slc', '/assess', '/work', '/tools'],
    groups: [
      {
        heading: 'Services',
        items: [
          {
            label: 'On-call Engineering',
            footerLabel: 'On-call Engineering',
            href: '/services',
            description:
              'Fractional senior engineers embedded with your team to scope, build, rescue, and maintain production software.',
          },
          {
            label: 'AI Prototype Rescue Sprint',
            footerLabel: 'AI Prototype Rescue',
            href: '/prototype-rescue',
            description:
              'Fixed-fee A$2,490 ex GST five-day sprint to turn one fragile AI-built workflow into reliable software.',
          },
          {
            label: 'Simple, Lovable, Complete (SLC)',
            footerLabel: 'Simple, Lovable, Complete',
            href: '/slc',
            description:
              'Cut unnecessary scope from AI-generated software, improve the user experience, and finish core customer journeys.',
          },
          {
            label: 'Fixed-Fee Technical Assessments',
            footerLabel: 'Fixed-Fee Assessments',
            href: '/assess',
            description:
              'Independent A$690 ex GST engineering second opinion and A$4,900 ex GST platform discovery before you fund a build.',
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
      'Independent code audits, Australian tender claim verification, and automated release checks before you ship or submit.',
    matchPrefixes: ['/assure', '/slopcheck', '/tender-check', '/mergegate', '/adm-check', '/bundlebound', '/quarantine-check'],
    groups: [
      {
        heading: 'Products & services',
        items: [
          {
            label: 'SlopCheck',
            footerLabel: 'SlopCheck Code Audit',
            href: '/slopcheck',
            description:
              'Self-service code and web app quality audit. Free in-browser scan or A$79 incl. GST whole-repository report.',
          },
          {
            label: 'Tender Check',
            footerLabel: 'Tender & Grant Claim Check',
            href: '/tender-check',
            description:
              'Verify Australian tender and grant claims against your source documents. A$490 ex GST in three working days.',
          },
          {
            label: 'MergeGate Audit',
            footerLabel: 'MergeGate Audit',
            href: '/mergegate',
            description:
              'Checks whether your GitHub required checks actually run and block merges. Five free audits while we finish building MergeGate.',
          },
          {
            label: 'ADM Check',
            footerLabel: 'ADM Disclosure Check',
            href: '/adm-check',
            description:
              'Free checker for APP 1.7–1.9 automated decision-making disclosures, plus the A$149 ex GST Technical ADM Inventory Pack.',
          },
          {
            label: 'Bundlebound',
            footerLabel: 'Bundlebound',
            href: '/bundlebound',
            description:
              'Open-source CI verification that quotes, figures, dates, and links in reports match declared sources.',
          },
          {
            label: 'QuarantineCheck',
            footerLabel: 'QuarantineCheck',
            href: '/quarantine-check',
            description:
              'Open-source flaky-test quarantine for CI, with an owner, reason, and expiry date for each exception.',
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
              'Fixed-fee A$990 ex GST combined codebase and document claim check with one prioritised action list.',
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
      'Software for practical needs in financial planning, training, language learning, autonomous business operations and public transport access. Nexus, Forge and Aometry are in development, Zetto is paused and Fusion Transport Score is live.',
    matchPrefixes: ['/ventures'],
    groups: [
      {
        heading: 'Products',
        items: [
          {
            label: 'Transport Inequality Engine',
            href: '/ventures/tie',
            description:
              'Live public transport scoring tool for Victorian stops, built from Public Transport Victoria timetable data.',
          },
          {
            label: 'Nexus',
            href: 'https://nexus.axionventures.com.au/',
            external: true,
            description:
              'In development shared financial planning and saving for individuals and couples.',
          },
          {
            label: 'Aometry',
            href: 'https://aometry.axionventures.com.au/',
            external: true,
            description:
              'In development operating system for autonomous businesses.',
          },
          {
            label: 'Forge',
            href: '/ventures/forge',
            description:
              'In development training plan shaped around goals, equipment and available time.',
          },
          {
            label: 'Zetto',
            href: '/ventures/zetto',
            description:
              'Paused Japanese language practice concept built around reading, writing and speech.',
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
    matchPrefixes: ['/about', '/writing', '/policies', '/careers', '/contributors', '/life-at-axion'],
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
            label: 'Life at Axion',
            href: '/life-at-axion',
            description:
              'Our animated workplace comedy about building software with AI. One human, a team of robots and questionable working hours.',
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
  label: 'Available for engineering and software assurance enquiries',
  detail: 'We aim to reply within two business days',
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
    title: 'Fairness in outcomes',
    body: 'We look closely at who benefits, who bears the cost, and whether a software product genuinely improves conditions for the customers and teams relying on it.',
  },
  {
    number: '02',
    slug: 'personal-liberty',
    title: 'User ownership and clear exits',
    body: 'People should stay in control of their decisions, data, and accounts. We build clear commercial terms, usable data exports, and systems without artificial lock-in.',
  },
  {
    number: '03',
    slug: 'evidentiary-allegiance',
    title: 'Evidence first',
    body: 'We test assumptions against real code and user behaviour, separate verified facts from guesses, and change direction whenever the evidence shows a better path.',
  },
  {
    number: '04',
    slug: 'calibrated-effort',
    title: 'Proportional effort',
    body: 'We reuse proven tools where they already work, start with the simplest useful test, and build custom software only where existing options fall short.',
  },
];
