import type { Post } from '../types';

const post: Post = {
  slug: 'what-goes-wrong-in-ai-built-code',
  title: 'What actually goes wrong in AI-built code',
  description:
    'Ten common faults in AI-assisted code, their consequences, and practical checks for finding them.',
  date: '2026-12-06',
  category: 'Engineering',
  readingMinutes: 7,
  targetQuery: 'what goes wrong in ai generated code',
  faq: {
    heading: 'Questions about common AI code faults',
    headingId: 'what-goes-wrong-faq-heading',
    intro: 'TypeScript escapes, git secret clean-up, empty UI states, and scan limits.',
    items: [
      {
        question: 'How can I confirm an exposed key has been revoked?',
        answer:
          'Revoke or rotate the key with its provider, then use the provider’s key management page or a safe test request to confirm the old key no longer works. Check logs for unexpected use and update dependent services.',
      },
      {
        question: 'How do developers verify if an AI-generated test suite is actually testing anything?',
        answer:
          'Run the test runner directly, intentionally break a non-trivial assertion to confirm it fails, and check the exit code rather than trusting summary counts alone.',
      },
      {
        question: 'Where do automated repository scans stop and live reviews begin?',
        answer:
          'A static scan reads source files without running your app, so it can flag structural patterns and possible exposed keys within its file limits. It cannot verify live logins, payment callbacks or role permissions, which require testing on a staging site (see Axion Assure for engineer-led reviews).',
      },
    ],
  },
  blocks: [
    {
      type: 'p',
      text: 'AI-assisted apps can reach users and process payments while faults remain hidden in their code. Those faults can make later changes harder and create security or reliability risks.',
    },
    {
      type: 'p',
      text: 'These examples draw on our experience reading software, including newer AI-assisted builds. The list is a practical guide to faults worth checking, not a measured ranking of their cost or prevalence.',
    },
    { type: 'h2', text: 'Nothing here is exotic' },
    {
      type: 'p',
      text: 'None of these are clever bugs. They are ordinary neglect that one person could fix, and that nobody fixes because the app still loads.',
    },
    { type: 'h2', text: '1. Tests that do not exist, or do not run' },
    {
      type: 'p',
      text: 'A test suite that does not run can give a misleading signal of safety. The common version is a suite that fails to load because of a config problem nobody noticed, so the count reads as passing.',
    },
    {
      type: 'p',
      text: 'Cost: every later change is a coin toss. You cannot refactor, because you cannot tell what you broke. Check it by running the tests yourself and reading the exit code, not the summary line.',
    },
    { type: 'h2', text: '2. The type checker is switched off' },
    {
      type: 'p',
      text: 'Count the TypeScript bypasses (@ts-ignore, @ts-expect-error, and as any casts) across the project, then check whether strict mode is enabled. Skipping strict checks during rapid prototyping is common, leaving it disabled after launch removes the safety net before users catch the bug.',
    },
    {
      type: 'code',
      text: 'grep -rn "@ts-ignore\\|@ts-expect-error\\|: any\\|as any" src | wc -l',
    },
    { type: 'h2', text: '3. A committed .env file' },
    {
      type: 'p',
      text: 'This is the one to check tonight. A committed .env file in the repository usually means a live secret spent time in git history. Inspect tracked files and history for secrets, then rotate any exposed key. Deleting the file alone leaves the secret in prior commits.',
    },
    { type: 'h2', text: '4. Build output in the tree' },
    {
      type: 'p',
      text: 'Generated dependency and build directories such as node_modules, dist, .next and build can make clones larger and merges noisy. Check tracked files with git ls-files and ignore generated output where appropriate.',
    },
    { type: 'h2', text: '5. No lockfile, or two of them' },
    {
      type: 'p',
      text: 'Without a lockfile the next install can bring a different dependency tree. Multiple lockfiles can leave the intended package manager unclear. Check the repository root and build instructions for one current lockfile.',
    },
    { type: 'h2', text: '6. One file that holds the app' },
    {
      type: 'p',
      text: 'Watch for monolithic files over 900 lines where one component owns state, layout, data fetching, and formatting together. When unrelated screens live in the same file, edits can collide and isolated tests may be difficult. Inspect large files to see whether unrelated responsibilities can be separated.',
    },
    { type: 'h2', text: '7. Raw HTML injection' },
    {
      type: 'p',
      text: 'Calls to dangerouslySetInnerHTML, direct innerHTML assignment, and similar sinks often creep in from quick UI snippets. Whether they expose a cross-site scripting vulnerability depends on whether untrusted user data reaches them. Search for these sinks and trace their inputs and sanitisation.',
    },
    { type: 'h2', text: '8. eval and new Function' },
    {
      type: 'p',
      text: 'Dynamic evaluation can turn input into executable code and make analysis harder. Search for eval and new Function, then trace whether untrusted input can reach them.',
    },
    { type: 'h2', text: '9. Screens that only work with the demo data' },
    {
      type: 'p',
      text: 'The dashboard is beautiful and every number is seeded. The empty state was never built, so the first real user sees a blank page or a crash. This fault survives every code review because reviewers run the demo.',
    },
    {
      type: 'p',
      text: 'Check it by signing up as a new user in an incognito window and going nowhere near the sample data.',
    },
    { type: 'h2', text: '10. No path for a failure' },
    {
      type: 'p',
      text: 'Every fetch assumes success. There is a loading state and a success state, and nothing else. Then the third party rate limits you, the promise rejects, and the screen stays on the spinner forever. A user cannot tell that apart from a slow network, so they refresh and try again. Test timeout, rejected request and rate-limit responses to confirm the page offers a recovery path.',
    },
    { type: 'h2', text: 'What automated scanning covers' },
    {
      type: 'p',
      text: 'Automated repository scanning inspects source files statically within explicit file budgets and does not execute live user journeys or staging permissions. A clean scan complements manual staging tests rather than replacing full security testing.',
    },
    {
      type: 'p',
      text: 'AI coding tools help solo founders and small teams ship quickly. In our experience, an initial review for these structural faults often takes a few hours, depending on codebase size.',
    },
    { type: 'h2', text: 'The bill arrives as a decision' },
    {
      type: 'p',
      text: 'The costly slowdown is rarely a crash. It is the product improvement a team keeps postponing because editing brittle shared code feels too risky.',
    },
    {
      type: 'p',
      text: 'Run SlopCheck Free on up to 250 public GitHub files or 500 files in a private local ZIP archive in your browser with no account required to flag structural, copy, design, and security patterns for review. Findings identify relevant locations where applicable.',
    },
  ],
};

export default post;
