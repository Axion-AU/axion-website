import type { Post } from '../types';

const post: Post = {
  slug: 'what-goes-wrong-in-ai-built-code',
  title: 'What actually goes wrong in AI-built code',
  description:
    'Ten faults we keep finding when we read AI-assisted codebases, what each one costs you later, and how to find them yourself in an afternoon.',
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
        question: 'Why does deleting a committed .env file fail to fix an exposed API key?',
        answer:
          'Removing the file only updates the latest commit; previous commits in git history keep the original secret readable. Rotate exposed keys with the provider first.',
      },
      {
        question: 'How do developers verify if an AI-generated test suite is actually testing anything?',
        answer:
          'Run the test runner directly, intentionally break a non-trivial assertion to confirm it fails, and check the exit code rather than trusting summary counts alone.',
      },
      {
        question: 'Where do automated repository scans stop and live reviews begin?',
        answer:
          'Client-side static rules highlight code patterns, leaky keys, and dependency conflicts inside browser-memory limits without accounts or uploads, whereas staged deployments verify real logins, billing callbacks, and role permissions.',
      },
    ],
  },
  blocks: [
    {
      type: 'p',
      text: 'The apps work. That is the first thing to understand. People ship AI-assisted software, it takes payments, it gets users, and nothing catches fire. The problem shows up later, when the second year of changes costs three times what the first year did.',
    },
    {
      type: 'p',
      text: 'We read a lot of codebases. That includes an internal inventory of 145 repositories across our own ventures, a partner organisation and personal projects, alongside newer AI-assisted builds. The reading was read-only and the method is documented, so the claim is checkable. What follows is the list of faults we keep meeting, roughly in the order they cost money.',
    },
    { type: 'h2', text: 'Nothing here is exotic' },
    {
      type: 'p',
      text: 'None of these are clever bugs. They are ordinary neglect that one person could fix, and that nobody fixes because the app still loads.',
    },
    { type: 'h2', text: '1. Tests that do not exist, or do not run' },
    {
      type: 'p',
      text: 'A test suite you cannot run is worse than no suite. It looks like safety. The common version is a suite that fails to load because of a config problem nobody noticed, so the count reads as passing.',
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
      text: 'This is the one to check tonight. A committed .env file in the repository usually means a live secret spent time in git history. Rotating the key is the real fix; deleting the file alone leaves the secret intact in prior commits.',
    },
    { type: 'h2', text: '4. Build output in the tree' },
    {
      type: 'p',
      text: 'Generated dependency and build directories (such as node_modules, dist, .next, and build) committed to git make every clone slow and every merge noisy, often alongside a missing package lockfile.',
    },
    { type: 'h2', text: '5. No lockfile, or two of them' },
    {
      type: 'p',
      text: 'No lockfile means the next install can bring a different dependency tree than the one in production. Two conflicting lockfiles means two package managers disagree about which build won.',
    },
    { type: 'h2', text: '6. One file that holds the app' },
    {
      type: 'p',
      text: 'Watch for monolithic files over 900 lines where one component owns state, layout, data fetching, and formatting together. When unrelated screens live in the same file, small edits collide and every unit test must mount the whole app.',
    },
    { type: 'h2', text: '7. Raw HTML injection' },
    {
      type: 'p',
      text: 'Calls to dangerouslySetInnerHTML, direct innerHTML assignment, and similar sinks often creep in from quick UI snippets. Whether they expose a cross-site scripting vulnerability depends on whether untrusted user data reaches them.',
    },
    { type: 'h2', text: '8. eval and new Function' },
    {
      type: 'p',
      text: 'Rare in production code, common in code that was generated to solve a parsing problem quickly. It defeats bundling, breaks analysis tools, and turns any input that reaches it into executable code.',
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
      text: 'Every fetch assumes success. There is a loading state and a success state, and nothing else. Then the third party rate limits you, the promise rejects, and the screen stays on the spinner forever. A user cannot tell that apart from a slow network, so they refresh and try again.',
    },
    { type: 'h2', text: 'What automated scanning covers' },
    {
      type: 'p',
      text: 'Automated repository scanning inspects source files statically within explicit file budgets and does not execute live user journeys or staging permissions. A clean scan complements manual staging tests rather than replacing full security testing.',
    },
    {
      type: 'p',
      text: 'AI coding tools help solo founders and small teams ship quickly. Catching these recurring structural faults early takes hours rather than quarters.',
    },
    { type: 'h2', text: 'The bill arrives as a decision' },
    {
      type: 'p',
      text: 'The costly slowdown is rarely a crash. It is the product improvement a team keeps postponing because editing brittle shared code feels too risky.',
    },
    {
      type: 'p',
      text: 'Run SlopCheck Free on up to 250 public GitHub files or 500 private local ZIP files in your browser with no account required to flag the exact file paths and lines across structural, copy, design, and security checks.',
    },
  ],
};

export default post;
