import { principles } from './site';

export { principles };

export type FdeQuality = {
  title: string;
  body: string;
};

export const fdeQualities: FdeQuality[] = [
  {
    title: 'Continuity',
    body: 'You work with an engineering partner who learns your systems, constraints and priorities over time instead of starting from zero on every ticket.',
  },
  {
    title: 'Flexibility',
    body: 'Scale engineering involvement up during critical builds or handovers, then dial back to steady maintenance without carrying idle overhead.',
  },
  {
    title: 'Practical expertise',
    body: 'We help determine what is actually worth building, say no to unnecessary complexity and write production software your team can own.',
  },
];

export type FdeArea = {
  slug: string;
  title: string;
  summary: string;
  body: string;
  outcomes: string[];
  fit: string;
};

export const fdeAreas: FdeArea[] = [
  {
    slug: 'decide',
    title: 'Decide what to build',
    summary:
      'Translate operational goals into clear technical choices before committing engineering time.',
    body: 'Many software problems start with an unclear brief or competing vendor advice. We spend time understanding how your organisation operates, evaluate build-versus-buy trade-offs and define a practical scope.',
    outcomes: [
      'Clear technical scope aligned to business constraints',
      'Honest comparison of off-the-shelf versus custom builds',
      'Early identification of integration and operational risks',
    ],
    fit: 'You have an operational bottleneck or product goal and need senior judgement before writing code.',
  },
  {
    slug: 'build',
    title: 'Build and ship',
    summary:
      'Design and deliver web applications, APIs, data pipelines and internal tools in small, tested steps.',
    body: 'Architecture, interface, data model, automated tests and deployment move together. Every increment ships working software with a clear single owner.',
    outcomes: [
      'Production software delivered in agreed increments',
      'Clean data models, authentication boundaries and test coverage',
      'Code, repositories and accounts held in your name',
    ],
    fit: 'You know what needs to exist and want dependable engineering capacity that integrates with your team.',
  },
  {
    slug: 'harden',
    title: 'Harden and rescue',
    summary:
      'Stabilise fragile systems, unshipped prototypes or stalled vendor builds without a needless rewrite.',
    body: 'We map what is actually running across code, data, dependencies and failure paths, then secure access boundaries, fix unreliable state and add verification in an order that keeps the organisation moving.',
    outcomes: [
      'Authentication, permissions and input validation hardened for real users',
      'Data integrity and failure-path recovery stabilised',
      'Automated checks around core user and operational flows',
    ],
    fit: 'An existing product or prototype works in demos but breaks under real usage, or depends on brittle code.',
  },
  {
    slug: 'maintain',
    title: 'Maintain and evolve',
    summary:
      'Keep critical software dependable after launch with an engineer on call who knows the system.',
    body: 'Software degrades quickly without context. We stay available to ship targeted improvements, manage dependency and platform updates and support handover whenever your internal team grows.',
    outcomes: [
      'Steady maintenance without full-time hiring overhead',
      'Runbooks and documentation kept current as the system evolves',
      'Clean handover to internal engineers at any point',
    ],
    fit: 'Your software is live and important to the business, and you need reliable continuity as requirements change.',
  },
];

export type SlopCheckArea = {
  title: string;
  question: string;
  detail: string;
};

export const slopCheckAreas: SlopCheckArea[] = [
  {
    title: 'Engineering quality',
    question: 'Does the codebase hold together under change and real traffic?',
    detail:
      'Checks structure, error handling, disabled checks, test coverage, dependencies and common operational risks.',
  },
  {
    title: 'Interface design',
    question: 'Is the layout clear, accessible and consistent?',
    detail:
      'Checks layout consistency, contrast, responsive behaviour and accessible markup.',
  },
  {
    title: 'Copywriting',
    question: 'Does your public copy say what you mean, in plain language?',
    detail:
      'Flags vague claims, inconsistencies and internal jargon that should not be public.',
  },
  {
    title: 'Product simplicity',
    question: 'Does the product stay focused on what users need to do?',
    detail:
      'Finds unnecessary complexity and duplicate flows that slow delivery and confuse buyers.',
  },
];

export type SlopCheckTier = {
  title: string;
  price: string;
  summary: string;
  details: string[];
  ctaLabel: string;
  ctaHref: string;
};

export const slopCheckTiers: SlopCheckTier[] = [
  {
    title: 'SlopCheck Free',
    price: 'A$0 · In-browser',
    summary:
      'Scan a public GitHub repository, a local private ZIP archive, or a published web URL directly in your browser without creating an account.',
    details: [
      'Up to 250 prioritised GitHub files (3 MB), 500 local ZIP files (6 MB), or a live web URL',
      'Private ZIP source code stays in browser memory and never leaves your device',
      'Four-area risk score, evidence-backed findings and shareable summary',
      'Free GitHub Action (Axion-AU/slopcheck-action) for pull-request checks',
    ],
    ctaLabel: 'Start free assessment',
    ctaHref: 'https://slopcheck.axionventures.com.au',
  },
  {
    title: 'Full-Tree Report',
    price: 'A$79 · incl. GST',
    summary:
      'One-time automated whole-repository assessment for a single repository or connected multi-repository system.',
    details: [
      'Up to 1,500 files (8 MB) for one repository, or 10 repositories / 2,500 files (14 MB) total',
      'Consolidated PDF report, prioritised fix list and Markdown ticket backlog',
      'Structured JSON evidence and architecture diagrams',
      'Delivered by email (typically 30–90 minutes), with automatic refund on failed builds',
      'Automated static analysis, not a human code review or penetration test',
    ],
    ctaLabel: 'Order whole-repository report',
    ctaHref: 'https://slopcheck.axionventures.com.au/report/',
  },
];

export type AssessmentTier = {
  topic: 'quote-review' | 'second-opinion' | 'discovery';
  featured?: boolean;
  title: string;
  price: string;
  duration: string;
  suits: string;
  access: string;
  ctaLabel: string;
  highlights: string[];
};

export const assessmentTiers: AssessmentTier[] = [
  {
    topic: 'quote-review',
    title: 'Quote review',
    price: 'A$390',
    duration: 'Fixed fee · 2 working days after we receive the agreed quote documents',
    suits:
      'Buyers about to sign one software project and deciding whether the short quotes in hand price the same job.',
    access:
      'Up to two short quote documents for the same project, plus a short note on what you need to decide. No repository access is needed for this review.',
    ctaLabel: 'Enquire about the A$390 quote review',
    highlights: [
      'Written verdict on whether the quotes price the same project',
      'Exact questions to send back before you sign',
      'Scope and fee confirmed in writing before work begins',
    ],
  },
  {
    topic: 'second-opinion',
    featured: true,
    title: 'Second opinion',
    price: 'A$690',
    duration: 'Fixed fee · 3 working days from access',
    suits:
      'Founders or engineering leads deciding one technical question: build versus buy, architecture direction, or checking a vendor quote.',
    access:
      'Read-only repository access (GitHub or GitLab) plus a short note describing the decision and constraints.',
    ctaLabel: 'Enquire about the A$690 second opinion',
    highlights: [
      'One-page written engineering assessment sent by email',
      'Trade-offs weighed against your budget, timeline and team constraints',
      '50% on booking and 50% on delivery, with one follow-up revision round',
    ],
  },
  {
    topic: 'discovery',
    title: 'Platform discovery',
    price: 'A$4,900',
    duration: 'Fixed fee · 2 weeks from access',
    suits:
      'Organisations facing a slow, fragile or stalled system before funding a rebuild, repair or partner handover.',
    access:
      'Read-only access to repositories, hosting and deployment panels, plus brief conversations with people using the system.',
    ctaLabel: 'Enquire about the A$4,900 platform discovery',
    highlights: [
      'Plain-English inventory of what exists, what is duplicated and how access works',
      'Prioritised list of issues with effort estimates',
      'Recommendation on what to fund first and why',
      'Portable costed brief (scope, assumptions and risks) for any build partner',
      'Week-one update, closing walkthrough and one round of revisions',
    ],
  },
];

export const assessmentNotes = {
  currency:
    'Advisory fees are in Australian dollars, excluding GST. Scope and fee are confirmed in writing before work begins.',
  certification:
    'Assessments identify engineering issues and risks requiring attention; they do not certify a system as safe for live use.',
} as const;

export const engagementSteps = [
  {
    number: '01',
    title: 'Initial conversation',
    body: 'Share what you are building, maintaining or deciding. We aim to reply within two business days.',
  },
  {
    number: '02',
    title: 'Written scope',
    body: 'Confirm whether to start with a self-service SlopCheck code scan, a fixed-fee advisory review or ongoing engineering support.',
  },
  {
    number: '03',
    title: 'Iterative delivery',
    body: 'Work progresses in agreed increments with working software, clear trade-offs and direct communication.',
  },
  {
    number: '04',
    title: 'Full ownership',
    body: 'Code, infrastructure, documentation and accounts remain in your name so your team is never locked in.',
  },
] as const;

export const commitments = [
  'You work directly with the engineers doing the work.',
  'Scope, expectations and commercial terms are agreed in writing.',
  'Code, infrastructure and accounts stay in your name.',
  'Systems are documented so your team can operate or transition them cleanly.',
] as const;
