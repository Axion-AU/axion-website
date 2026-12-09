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
  blocks: [
    {
      type: 'p',
      text: 'The apps work. That is the first thing to understand. People ship AI-assisted software, it takes payments, it gets users, and nothing catches fire. The problem shows up later, when the second year of changes costs three times what the first year did.',
    },
    {
      type: 'p',
      text: 'We read a lot of codebases—including an internal inventory of 145 repositories across our own ventures, a partner organisation and personal projects, alongside newer AI-assisted builds. The reading was read-only and the method is documented, so the claim is checkable. What follows is not a statistical survey. It is the list of faults we keep meeting, roughly in the order they cost money.',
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
      text: 'Count the `@ts-ignore`, `@ts-expect-error` and `as any` lines. Then look at whether strict mode is on. In a fast build, turning strict off is a reasonable trade. Leaving it off after launch is not, because it removes the one tool that catches a change before your users do.',
    },
    {
      type: 'code',
      text: 'grep -rn "@ts-ignore\\|@ts-expect-error\\|: any" src | wc -l',
    },
    { type: 'h2', text: '3. A committed .env file' },
    {
      type: 'p',
      text: 'This is the one to check tonight. A file named `.env` in the repository usually means a live key spent time in git history. Rotating the key is the fix. Deleting the file is not, because the history keeps it.',
    },
    { type: 'h2', text: '4. Build output in the tree' },
    {
      type: 'p',
      text: '`node_modules`, `dist`, `.next` and `build` committed to git make every clone slow and every merge noisy. They also hide which dependency was actually used, because the lockfile usually went missing at the same time.',
    },
    { type: 'h2', text: '5. No lockfile, or two of them' },
    {
      type: 'p',
      text: 'No lockfile means the next install can bring a different tree than the one that works. Two lockfiles means two package managers disagree and nobody knows which one built the current deploy. Both are cheap to fix now and expensive to fix during an incident.',
    },
    { type: 'h2', text: '6. One file that holds the app' },
    {
      type: 'p',
      text: 'We sample for files over 900 lines. The pattern is a single component that owns state, layout, data fetching and formatting. It is not a style problem. It means every two people who work on it conflict, and every test of it needs the whole app.',
    },
    { type: 'h2', text: '7. Raw HTML injection' },
    {
      type: 'p',
      text: '`dangerouslySetInnerHTML`, direct `innerHTML` assignment and their equivalents. Sometimes there is a real reason. Often the reason is that a string was pasted in and it worked. Whether it is a vulnerability depends on where the string comes from, and that is worth ten minutes of tracing.',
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
    { type: 'h2', text: 'What this list is not' },
    {
      type: 'p',
      text: 'It is not a security audit. We read at most 40 files per repository, and we cannot see what we did not sample. A clean result means we found nothing in the part we read. It does not mean the app is safe, and any tool that tells you otherwise is overstating what a scan can know.',
    },
    {
      type: 'p',
      text: 'It is also not an argument against AI-assisted development. Building with these tools is how a single person ships a working product at all. The list exists because the same shortcuts recur, they are findable, and the cost of finding them early is measured in hours rather than quarters.',
    },
    { type: 'h2', text: 'The bill arrives as a decision' },
    {
      type: 'p',
      text: 'The expensive part is rarely a crash. It is the feature you keep postponing because touching the code that would hold it feels risky. That is when a working app starts to feel like a liability, and it happens months after the decisions that caused it.',
    },
    {
      type: 'p',
      text: 'If you want the first seven of these checked on your own repository, SlopCheck runs a free structural scan and shows you the exact lines it found. No account, and it reads only what you make public.',
    },
  ],
};

export default post;
