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
  description: string;
  ctaLabel: string;
  highlights: string[];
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
    description:
      'For one specific technical decision. Share read-only repository access and your question; we return a one-page written engineering view by email.',
    ctaLabel: 'Book A$490 second opinion',
    highlights: [
      'One-page written engineering assessment sent by email',
      'Trade-offs weighed against your constraints',
      'Clear recommendation with no follow-on obligation',
    ],
  },
  {
    topic: 'discovery',
    number: '02',
    title: 'Platform discovery',
    price: 'A$9,900',
    duration: 'Fixed fee · 2 weeks from access',
    suits:
      'Organisations facing a slow, fragile or stalled system before funding a rebuild, repair or partner handover.',
    access:
      'Read-only access to repositories, hosting and deployment panels, plus brief conversations with people using the system.',
    description:
      'For a whole platform before rebuilding, repairing or funding it. Includes a week-one written update, closing walkthrough and one round of revisions.',
    ctaLabel: 'Book A$9,900 platform discovery',
    highlights: [
      'Plain-English inventory of what exists, what is duplicated and how access works',
      'Prioritised list of issues with effort estimates',
      'Recommendation on what to fund first and why',
      'Portable costed brief (scope, assumptions and risks) for any build partner',
      'Week-one update, closing walkthrough and one round of revisions',
    ],
  },
];

export const discoveryDeliverables = [
  'A plain-English inventory of what exists, what is duplicated and how access works.',
  'A recommended course of action and the reasoning behind it.',
  'A prioritised list of issues, with an indication of effort.',
  'A recommendation on what to fund first and whom it should serve.',
  'A costed brief with scope, assumptions and risks for a build partner.',
] as const;

export const assessmentNotes = {
  currency:
    'Fees in Australian dollars, excluding GST. We confirm the scope and fee in writing before starting or changing the work.',
  certification:
    'The assessment identifies issues that need further assurance. It provides no certification that a platform is safe for live use.',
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
      'Take a working AI-built prototype and make it safe for real users and maintainable by a team.',
    body: 'AI coding tools make it fast to reach a demo, then leave behind brittle state, missing auth checks, duplicated logic, failing edge cases and zero tests. We keep what works in your prototype, harden the data model and security boundaries, add automated verification and deploy it cleanly.',
    deliverables: [
      'Auth, permissions and input validation hardened for real users',
      'Data model cleanup, migrations and failure-path error handling',
      'Automated tests covering core flows and edge cases',
      'Clean repository structure, runbook and full handover',
    ],
    fit: 'You have an AI-built prototype or MVP that works in demos, and need it ready for production users.',
    shape: 'Two to four weeks, or scoped via a A$490 or A$9,900 assessment.',
    ctaLabel: 'Discuss Deslop',
    ctaHref: '/contact?topic=deslop',
  },
  {
    number: '02',
    slug: 'discovery',
    title: 'Technical discovery',
    summary: 'A short, fixed-price investigation ending in a written recommendation and a costed plan.',
    body: 'Discovery is for situations where the right technical direction is unclear. We review the existing system, speak with the people who use it, test the brief’s assumptions and compare realistic options so you have a concrete document to decide from.',
    deliverables: [
      'A description of the current system and its constraints',
      'Two or three realistic options, with costs and risks',
      'A recommended approach',
      'An estimate and delivery plan for the next stage',
    ],
    fit: 'You have a problem but no agreed solution, or a vendor has quoted a project you cannot evaluate.',
    shape: 'Two weeks from access (A$9,900) or three working days for a single-decision second opinion (A$490).',
    ctaLabel: 'Compare A$490 and A$9,900 assessments',
    ctaHref: '/assess',
  },
  {
    number: '03',
    slug: 'engineering',
    title: 'Product engineering',
    summary: 'Design and delivery in milestones, with working software at the end of each one.',
    body: 'We build web applications, APIs, internal tools and data systems. Work is divided into milestones so you can see progress and change direction without paying for a whole project up front. Architecture, interface, data model, tests and deployment are handled by the same team.',
    deliverables: [
      'Working software at each milestone',
      'Architecture and data model documentation',
      'Automated tests and a deployment pipeline',
      'A runbook and handover',
    ],
    fit: 'You know what needs to exist and need a small team to design and build it.',
    shape: 'Typically six to twenty weeks, depending on the system.',
    ctaLabel: 'Discuss this work',
    ctaHref: '/contact?topic=client',
  },
  {
    number: '04',
    slug: 'modernisation',
    title: 'Modernisation and rescue',
    summary: 'Repair, replace or finish a system that is fragile, unsupported or never shipped.',
    body: 'We start by establishing what is actually there: the code, the data, the dependencies and the operational risks. Then we stabilise the parts that need to keep running and replace the rest in an order that does not interrupt the organisation. This is usually less risky and less expensive than a full rewrite.',
    deliverables: [
      'A risk and dependency assessment',
      'A stabilisation plan',
      'Incremental replacement work',
      'Documentation and handover',
    ],
    fit: 'A critical system is difficult to change, depends on one person, or has stalled before delivery.',
    shape: 'Scoped after a discovery. Delivered in milestones.',
    ctaLabel: 'Discuss this work',
    ctaHref: '/contact?topic=client',
  },
  {
    number: '05',
    slug: 'ai',
    title: 'AI and automation',
    summary: 'Automation and analysis where a model is useful, with review and clear limits.',
    body: 'We build systems that read, classify, search, summarise or draft, usually as part of an existing workflow. The model is one component. Most of the work is data preparation, evaluation, human review, cost control and integration with the systems people already use. If a model is the wrong tool for the problem, we will say so.',
    deliverables: [
      'An assessment of whether the task is suitable',
      'A working prototype on real data',
      'Human review and audit paths',
      'Cost and failure monitoring',
      'Integration and handover',
    ],
    fit: 'A repetitive process needs judgement at the edges, or a large document set needs to be searched and summarised.',
    shape: 'Scoped after a discovery. Start with one bounded workflow.',
    ctaLabel: 'Discuss this work',
    ctaHref: '/contact?topic=client',
  },
];

export const engagementSteps = [
  {
    number: '01',
    title: '30-minute call',
    body: 'Share the problem and constraints so we can confirm fit. No preparation needed; replies arrive within two business days.',
  },
  {
    number: '02',
    title: 'Written scope or assessment',
    body: 'Start with a A$490 second opinion (3 working days) or a A$9,900 discovery (2 weeks). You get written options and a fixed price for delivery.',
  },
  {
    number: '03',
    title: 'Milestone delivery',
    body: 'Work runs in milestones with an agreed outcome, price and date. You review working software at the end of each stage.',
  },
  {
    number: '04',
    title: 'Documented handover',
    body: 'Code, infrastructure and runbooks transfer into your name so your team can run the system independently or keep working with us.',
  },
];

export const commitments = [
  'You work with the people doing the work.',
  'Each stage has a written scope, price and date.',
  'Code, infrastructure and accounts are in your name.',
  'We document the system and how to operate it.',
];
