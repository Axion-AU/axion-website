import type { Post } from '../types';

const post: Post = {
  slug: 'vibe-coded-app-production-readiness-checklist',
  title: 'Production readiness checklist for AI-built apps (and when to refactor vs rewrite)',
  description:
    'Pre-launch security, webhook, and repository checklist for Lovable, Bolt, Replit, or Cursor apps, plus clear rules for refactoring vs rebuilding.',
  date: '2026-12-09',
  category: 'Guides',
  readingMinutes: 3,
  targetQuery: 'vibe coding production readiness checklist',
  faq: {
    heading: 'Questions about launching AI-built apps',
    headingId: 'vibe-checklist-faq-heading',
    intro: 'Authentication checks, refactoring vs rewriting, and runtime verification limits.',
    items: [
      {
        question: 'Which security checks should I run first?',
        answer:
          'Start with server-side authorisation for protected routes and private data. Then check cross-tenant access, review public environment variables for secrets, and test payment or webhook boundaries if your app uses them.',
      },
      {
        question: 'How do founders spot when targeted hardening is safer than starting over?',
        answer:
          'Keep your existing stack if migrations run cleanly, paying customers complete core sign-up or checkout paths, and defects are isolated to missing server permissions, exposed environment variables, or unhandled third-party timeout branches.',
      },
      {
        question: 'Can a static scan replace live authentication and payment testing?',
        answer:
          'No. Static code checks surface leaked keys, missing checks, and hygiene issues, while webhook replay tests and live role-boundary verification require executing real staging accounts.',
      },
    ],
  },
  blocks: [
    {
      type: 'p',
      text: 'AI coding tools make it cheap to reach a working prototype and surprisingly easy to ship fragile assumptions into production. This checklist helps founders identify what needs fixing before launch and decide whether to refactor or rebuild.',
    },
    {
      type: 'h2',
      text: '1. Authentication, authorisation and client-side trust',
    },
    {
      type: 'ul',
      items: [
        'Verify that every protected route and API handler enforces authorisation on the server, in addition to hiding buttons or checking session state in the browser.',
        'Check environment variables prefixed with VITE_ or NEXT_PUBLIC_: these prefixes make values available to browser code. Confirm service-role keys, webhook secrets and database admin credentials live strictly on the server.',
        'If using managed backends such as Supabase or Firebase, verify Row-Level Security (RLS) or Firestore rules prevent signed-out users from accessing private records and prevent users from reading or changing another tenant’s records.',
      ],
    },
    {
      type: 'h2',
      text: '2. Data integrity, payments and failure paths',
    },
    {
      type: 'ul',
      items: [
        'Test webhook handlers (such as Stripe checkout events) for signature verification, idempotency on duplicate retries, and clean failure recovery when downstream delivery fails.',
        'Confirm empty states, network timeouts and 4xx/5xx API responses show clear recovery paths instead of infinite loading spinners or unhandled exceptions.',
        'Verify input validation and length bounds exist on every public POST endpoint alongside browser form controls.',
      ],
    },
    {
      type: 'h2',
      text: '3. Repository hygiene and repeatable builds',
    },
    {
      type: 'ul',
      items: [
        'Keep one package manager lockfile committed and ensure .env files with real secrets are excluded from git history (if a key was committed, rotate it).',
        'Run the type checker and automated tests from a clean checkout. A test script that echoes success or skips failing assertions gives false confidence.',
        'Check that build artefacts and node_modules stay out of source control via .gitignore.',
      ],
    },
    {
      type: 'h2',
      text: 'When to harden in place vs rebuild',
    },
    {
      type: 'p',
      text: 'Founders often assume a messy AI-built codebase requires starting again from scratch. A full rewrite can take substantial time to reproduce existing behaviour and may introduce new bugs.',
    },
    {
      type: 'ul',
      items: [
        'Harden and refactor in place when the core data model is sound, user workflows work, and faults sit in isolated boundaries: missing server-side auth checks, exposed client secrets, oversized components, missing tests or brittle third-party error handling.',
        'Consider a selective rebuild of specific modules (or the whole system) only when the fundamental data model cannot represent real business rules, authentication and tenancy are tangled through every query with no test safety net, or dependency/runtime lock-in blocks basic operational requirements.',
      ],
    },
    {
      type: 'h2',
      text: 'What this checklist cannot verify',
    },
    {
      type: 'p',
      text: 'A checklist and static code scan establish structural hygiene and visible configuration risks; they do not replace runtime testing against real accounts, load testing or a formal penetration test where compliance demands one.',
    },
    {
      type: 'p',
      text: 'Start by checking your repository locally with SlopCheck Free in the browser (up to 250 public GitHub files or 500 files in a private ZIP archive), or request an Axion Assure Launch-Readiness Pass (A$990 excluding GST), which audits one codebase, checks one supporting document set and returns a prioritised action list. The separate Prototype Rescue Sprint implements an agreed repair for A$2,490 excluding GST.',
    },
  ],
};

export default post;
