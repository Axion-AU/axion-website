import type { Post } from '../types';

const post: Post = {
  slug: 'first-external-contributions',
  title: 'How we checked five pull requests from engineers outside Axion',
  description:
    'How we checked five pull requests from outside engineers across QuarantineCheck, Bundlebound and SlopCheck Action: tests run, edge cases and outcomes.',
  date: '2026-12-14',
  category: 'Engineering',
  readingMinutes: 5,
  targetQuery: 'how to review AI-assisted pull requests',
  blocks: [
    {
      type: 'p',
      text: 'Five engineers outside Axion had changes merged into three of our open-source tools on 14 December once local verification finished (the five GitHub merges ran between 09:13 and 09:17 AEDT). None of the five had contributed to these repositories before. QuarantineCheck’s test suite grew from 20 to 35 tests across its three changes; Bundlebound’s grew from 57 to 58. Each change fixed a scoped public issue, and each one landed only after we had checked out the branch, run its tests ourselves and probed the cases its own tests did not cover.',
    },
    {
      type: 'p',
      text: 'The five merges are small. Scoped issues, small fixes, evidence for every claim. The contributors are named with links to their work on our contributors page. This article sets out what landed and how it was checked, so you can judge the review by reading it.',
    },
    { type: 'h2', text: 'What landed' },
    {
      type: 'ul',
      items: [
        'QuarantineCheck, from @RiyanshJaiswal: malformed entries in a quarantine manifest now report clear problems instead of crashing. Invalid expiry dates and duplicate entries stay blocking, and a problem on one test no longer wrongly invalidates a similarly named test.',
        'QuarantineCheck, from @ktwu1997: JUnit retry records from Maven Surefire (flakyFailure, rerunFailure and their error variants) now count as failed attempts on the same commit. A test that failed and then passed on retry is provable as flaky from a single file.',
        'QuarantineCheck, from @shreyashnpc: synthetic JUnit fixtures for pytest, Vitest, Playwright and Go test output, with parser tests pinning how each runner\u2019s shape is read. Test-only change, no behaviour change.',
        'Bundlebound, from @Beehtrix: FY2025-26 now reads as one financial-year period. Before the fix it read as FY2025 with a dangling -26 that matched nothing.',
        'SlopCheck Action, from @Tejaa11: a new ignore-paths input excludes vendored and generated files before the file sample is drawn, and the report states how many files were excluded.',
      ],
    },
    {
      type: 'p',
      text: 'Across the three QuarantineCheck changes the test suite grew from 20 tests to 35, and all 35 pass on the merged code. Bundlebound\u2019s suite went from 57 to 58. The SlopCheck Action change kept its 110-assertion smoke test green. None of the three tools has any GitHub stars yet, so these five contributions reflect initial external pull requests rather than broad adoption.',
    },
    { type: 'h2', text: 'How each change was checked' },
    {
      type: 'p',
      text: 'Passing continuous integration (CI), or a contributor\u2019s own test run, counted for nothing on its own. For every pull request we checked out the branch and ran the full suite locally, against the baseline as well as the change, so a claimed regression test could be confirmed to fail without the fix and pass with it.',
    },
    {
      type: 'p',
      text: 'Then we fed the changed code inputs the pull requests had not tested: expiry values as lists, booleans and null; a retry failure followed by a final skip; financial-year ranges in four spellings; ignore patterns that overlap and patterns that nearly match by accident. The findings we chose not to block on became public follow-up issues with acceptance criteria instead of reasons to hold up correct work.',
    },
    {
      type: 'p',
      text: 'The three QuarantineCheck pull requests all touched the same test file. Before merging any of them we merged all three locally in sequence and ran the combined suite, then rechecked mergeability after each landing.',
    },
    { type: 'h2', text: 'On AI assistance' },
    {
      type: 'p',
      text: 'Two of the five changes arrived with visible AI assistance: one contributor said so in the pull request, and another carried a Claude Code footer. It made no difference to the outcome. The gate is the diff: does it fix the issue, do the tests prove it, does it stay in scope, does anything new depend on a library we did not need? Human-written code fails those questions regularly. AI-written code passes them regularly. We would rather maintain five well-tested small fixes than adjudicate how they were produced.',
    },
    {
      type: 'p',
      text: 'One contributor also modelled the restraint we ask for. @shreyashnpc noticed a quirk in how test names are built when a runner omits a classname, pinned the current behaviour in a test, described the oddity in the pull request and offered a separate follow-up instead of changing behaviour inside a test-only contribution. That follow-up is now a public issue with the direction decided.',
    },
    { type: 'h2', text: 'What this shows, and what it does not' },
    {
      type: 'p',
      text: 'It shows that five engineers outside Axion could find our issues, understand them without asking us questions, and land changes that survived independent review. The review record is public, on each pull request, including what we probed and what we chose not to block on. It does not prove that anyone uses these tools in anger. The contributors are volunteers, not customers, and we will not describe them as either.'
    },
    {
      type: 'p',
      text: 'What you can do with this is inspect it. The tools are free, offline and small enough to read. If you maintain software that AI helped build, run the same check over it: our free SlopCheck scan covers engineering quality, interface design, copywriting and product simplicity, in your browser, on a public repository or a local archive.',
    },
    {
      type: 'p',
      text: 'If you write code and want a bounded piece of work with tests waiting, the open help-wanted issues on QuarantineCheck, Bundlebound and the SlopCheck Action state the problem, the expected behaviour and the verification required. Contributions are voluntary and governed by each repository\u2019s licence, and they get the same review described here.',
    },
  ],
};

export default post;
