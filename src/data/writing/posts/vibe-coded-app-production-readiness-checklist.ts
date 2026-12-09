import type { Post } from '../types';

const post: Post = {
  slug: 'vibe-coded-app-production-readiness-checklist',
  title: 'Production readiness checklist for AI-built apps (and when to refactor vs rewrite)',
  description:
    'A practical pre-launch checklist for founders shipping apps built with Lovable, Bolt, Replit or Cursor, plus clear criteria for deciding between targeted remediation and a rebuild.',
  date: '2026-12-09',
  category: 'Guides',
  readingMinutes: 8,
  targetQuery: 'vibe coding production readiness checklist',
  blocks: [
    {
      type: 'p',
      text: 'AI coding tools make it cheap to reach a working prototype and surprisingly easy to ship fragile assumptions into production. Most founders do not need a rewrite—they need an ordered check of the failure boundaries that break once real customers, real money and multiple changes arrive.',
    },
    {
      type: 'h2',
      text: '1. Authentication, authorisation and client-side trust',
    },
    {
      type: 'ul',
      items: [
        'Verify that every protected route and API handler enforces authorisation on the server, not only by hiding buttons or checking session state in the browser.',
        'Check environment variables prefixed with VITE_ or NEXT_PUBLIC_: anything exposed there ships in the public JavaScript bundle. Confirm service-role keys, webhook secrets and database admin credentials live strictly on the server.',
        'If using managed backends such as Supabase or Firebase, verify Row-Level Security (RLS) or Firestore rules explicitly deny unauthenticated reads and cross-tenant writes.',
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
        'Verify input validation and length bounds exist on every public POST endpoint, not only in browser form controls.',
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
        'Check that build artifacts and node_modules are ignored rather than committed to source control.',
      ],
    },
    {
      type: 'h2',
      text: 'When to harden in place vs rebuild',
    },
    {
      type: 'p',
      text: 'Founders often assume a messy AI-built codebase requires throwing everything away and starting from scratch. In practice, full rewrites frequently waste months rebuilding edge cases the existing app already handles—while introducing new bugs.',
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
      type: 'quote',
      text: 'Run SlopCheck Free on a public GitHub repository or local private ZIP archive first, or start a guided project brief if you need an engineering second opinion or hands-on hardening.',
    },
  ],
};

export default post;
