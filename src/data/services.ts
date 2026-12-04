import { principles } from './site';

export { principles };

export type AssessmentTier = {
  topic: 'second-opinion' | 'discovery';
  number: string;
  title: string;
  price: string;
  duration: string;
  suits: string;
  access: string;
  ctaLabel: string;
  deliverables: string[];
};

export const assessmentTiers: AssessmentTier[] = [
  {
    topic: 'second-opinion',
    number: '01',
    title: 'Second opinion',
    price: 'A$490',
    duration: 'Fixed fee · 3 working days from access',
    suits:
      'Founders or engineering leads deciding one technical question: build versus buy, architecture direction, or checking a vendor quote.',
    access:
      'Read-only repository access (GitHub or GitLab) plus a short note describing the decision and constraints.',
    ctaLabel: 'Book A$490 second opinion',
    deliverables: [
      'A one-page written engineering assessment sent by email',
      'Concrete trade-offs weighed against your budget and timeline',
      'A clear recommendation with no follow-on retainer obligation',
    ],
  },
  {
    topic: 'discovery',
    number: '02',
    title: 'Platform discovery',
    price: 'A$9,900',
    duration: 'Fixed fee · 2 weeks from access',
    suits:
      'Organisations facing a slow, fragile or stalled system before funding a rebuild, repair or handover.',
    access:
      'Read-only access to repositories, hosting and deployment panels, plus brief conversations with people using the system.',
    ctaLabel: 'Book A$9,900 platform discovery',
    deliverables: [
      'A plain-English inventory of what exists, what is duplicated and how access works',
      'A prioritised list of issues, with effort estimates',
      'A recommendation on what to fund first and why',
      'A portable costed brief (scope, assumptions and risks) you can take to any build partner',
      'A written week-one update, closing walkthrough and one round of revisions',
    ],
  },
];

export const assessmentNotes = {
  currency:
    'Fees are in Australian dollars, excluding GST. We confirm scope and fee in writing before starting.',
  certification:
    'Assessments identify issues needing further assurance. They provide no certification that a platform is safe for live use.',
} as const;

export type Service = {
  number: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  deliverables: string[];
  fit: string;
  shape: string;
  ctaLabel: string;
  ctaHref: string;
};

export const services: Service[] = [
  {
    number: '01',
    slug: 'deslop',
    title: 'Deslop',
    summary:
      'Turn a working AI-built prototype into dependable software that is safe for real users and maintainable by a team.',
    body: 'AI coding tools make it fast to reach a demo, then leave behind brittle state, missing auth checks, duplicated logic, broken edge cases and zero tests. We keep what works in your prototype, harden the data model and security boundaries, add automated verification and deploy it cleanly.',
    deliverables: [
      'Auth, permissions and input validation hardened for real traffic',
      'Data model cleanup, migrations and failure-path error handling',
      'Automated tests covering critical user flows and edge cases',
      'Clean repository structure, runbook and handover in your name',
    ],
    fit: 'You have an AI-generated app or MVP that demos well, and need it reliable enough to launch to paying customers.',
    shape: 'Two to four weeks, or scoped via a A$490 or A$9,900 assessment.',
    ctaLabel: 'Discuss Deslop',
    ctaHref: '/contact?topic=deslop',
  },
  {
    number: '02',
    slug: 'discovery',
    title: 'Technical discovery',
    summary:
      'A fixed-price investigation ending in a written recommendation and a costed plan before you commit to a larger build.',
    body: 'Discovery is for situations where the right technical direction is unclear. We review the existing system, speak with the people who use it, test the assumptions in the brief and compare realistic options so you have a clear document to decide from.',
    deliverables: [
      'A plain-English inventory of the current system and its constraints',
      'Two or three realistic options, with costs and risks',
      'A recommended approach',
      'An estimate and delivery plan for the next stage',
    ],
    fit: 'You have a problem without an agreed technical path, or a vendor quote you want checked independently.',
    shape: 'Two weeks from access (A$9,900) or three working days for one decision (A$490).',
    ctaLabel: 'Compare assessment options',
    ctaHref: '/assess',
  },
  {
    number: '03',
    slug: 'engineering',
    title: 'Product engineering',
    summary: 'Design and delivery in milestones, with working software at the end of each stage.',
    body: 'We build web applications, APIs, internal tools and data systems. Work is divided into milestones so you see progress and adjust scope without paying for an entire project up front.',
    deliverables: [
      'Working software at each milestone',
      'Architecture and data model documentation',
      'Automated tests and deployment pipeline',
      'Runbook and full repository handover',
    ],
    fit: 'You know what needs to exist and want a small engineering team to design and build it.',
    shape: 'Typically six to twenty weeks, depending on scope.',
    ctaLabel: 'Discuss a build',
    ctaHref: '/contact?topic=client',
  },
  {
    number: '04',
    slug: 'modernisation',
    title: 'Modernisation and rescue',
    summary: 'Repair, replace or finish a system that is fragile, unsupported or never shipped.',
    body: 'We establish what is actually running: the code, data, dependencies and operational risks. Then we stabilise what must stay online and replace failing parts incrementally without disrupting your organisation.',
    deliverables: [
      'Risk and dependency audit',
      'Stabilisation plan for live operations',
      'Incremental replacement delivered in milestones',
      'Documentation and operational handover',
    ],
    fit: 'A core system is hard to change, relies on one former contractor, or stalled before release.',
    shape: 'Scoped after a discovery. Delivered in milestones.',
    ctaLabel: 'Discuss rescue work',
    ctaHref: '/contact?topic=client',
  },
  {
    number: '05',
    slug: 'ai',
    title: 'AI and automation',
    summary: 'Automation and document analysis where a model helps, with human review and hard limits.',
    body: 'We build systems that read, classify, search or draft inside an existing workflow. Most of the engineering sits around data preparation, deterministic checks, human sign-off and cost limits. If a model is the wrong tool, we will say so.',
    deliverables: [
      'Assessment of whether the workflow fits a model',
      'Working prototype tested on real data',
      'Human review gates and audit trail',
      'Cost limits, failure monitoring and handover',
    ],
    fit: 'A manual workflow bottlenecks on reading, triaging or drafting documents at volume.',
    shape: 'Scoped after a discovery, starting with one bounded workflow.',
    ctaLabel: 'Discuss automation',
    ctaHref: '/contact?topic=client',
  },
];

export const engagementSteps = [
  {
    number: '01',
    title: '30-minute call',
    body: 'Share the problem and constraints so we can confirm fit. Replies arrive within two business days.',
  },
  {
    number: '02',
    title: 'Written scope or assessment',
    body: 'Start with a A$490 second opinion (3 working days), a A$9,900 discovery (2 weeks), or a direct milestone quote.',
  },
  {
    number: '03',
    title: 'Milestone delivery',
    body: 'Work runs in agreed milestones with clear deliverables, dates and fixed prices.',
  },
  {
    number: '04',
    title: 'Full handover',
    body: 'Code, infrastructure and runbooks transfer into your name so your team owns what is built.',
  },
];

export const commitments = [
  'You work directly with the engineers doing the work.',
  'Each stage has a written scope, fixed price and target date.',
  'Code, infrastructure and accounts stay in your name.',
  'Systems ship documented so another team can run them.',
];
