import type { Post } from '../types';

const post: Post = {
  slug: 'ai-app-slow-after-launch',
  title: 'Why your app gets slower to change after launch',
  description:
    'Learn how change friction builds up after launch, what to time this week, and what Axion observed in a structural review of 145 repositories.',
  date: '2026-12-06',
  category: 'Engineering',
  readingMinutes: 6,
  targetQuery: 'why is my app getting slower to change',
  faq: {
    heading: 'Questions about change slowdowns',
    headingId: 'slow-after-launch-faq-heading',
    intro: 'Measuring change friction, broken test signals, and when to refactor before scaling features.',
    items: [
      {
        question: 'How can I compare changes of different sizes?',
        answer:
          'Keep a log of comparable change types (for example, adding a form field or updating an API route), record scope before starting, and compare median elapsed hours across four to six changes rather than single diffs.',
      },
      {
        question: 'How can I tell if the test suite actually loaded?',
        answer:
          'Read the test runner output for load errors, check the exit code, and make a known assertion fail temporarily to confirm the runner catches it.',
      },
      {
        question: 'Can a static scan diagnose why changes take longer?',
        answer:
          'A static scan such as SlopCheck cannot measure delivery time, but it flags structural risks such as missing test suites, disabled type checks, and oversized files so you know where to inspect.',
      },
    ],
  },
  blocks: [
    {
      type: 'p',
      text: 'The app still loads, page times are fine, and you have not had an outage. Yet a change that took an afternoon in month one now takes a week, and you cannot name the day that started.',
    },
    {
      type: 'p',
      text: 'The extra time may go into finding the right code, making the change and checking that related behaviour still works. Measure those steps to see where your team is spending time.',
    },
    { type: 'h2', text: 'The typing is the cheap part' },
    {
      type: 'p',
      text: 'Take the last change you made and split it into three parts. Time spent finding where the code lives. Time spent making the edit. Time spent working out whether the edit broke something else.',
    },
    {
      type: 'p',
      text: 'The edit stays roughly the same size for years. The other two parts grow. On a codebase nobody has opened for a month, you can spend an hour reading before you type the first line. That hour does not feel like progress, because the diff does not show it.',
    },
    {
      type: 'p',
      text: 'This is also why estimates for small features go wrong. You estimate the edit. The two other parts are not in the number, and they are the ones that run over.',
    },
    { type: 'h2', text: 'Three numbers you can take this week' },
    {
      type: 'ul',
      items: [
        'Time to a trustworthy answer. Start the clock when you begin a change. Stop it when you know nothing else broke and can say why you know. If that moment never arrives, the test suite is decoration.',
        'Files touched by one change. Count them in the pull request, then inspect the diff for duplicated rules or unclear ownership. Some changes legitimately span implementation, tests and configuration.',
        'Places one fact lives. A price stored in the database, in a config file and in a hardcoded fallback gives three answers to one question. You will not know which one a customer saw.',
      ],
    },
    {
      type: 'p',
      text: 'Record comparable changes over several weeks and look for a trend. A single change can be misleading when its scope or complexity differs from the others.',
    },
    { type: 'h2', text: 'What a structural review turned up' },
    {
      type: 'p',
      text: 'On 3 December we inspected 145 repositories across internal software builds, a partner organisation, and early studio experiments. This was a convenience sample inspecting build health, test execution, and codebase structure rather than elapsed delivery times. Six met a baseline bar: the code builds cleanly, automated tests execute and pass, and the codebase models a real domain behind the user interface.',
    },
    {
      type: 'p',
      text: 'Most of the remaining repositories were early prototypes or retired experiments. The clearest warning signs showed up in the near misses:',
    },
    {
      type: 'p',
      text: 'One JavaScript suite reported 149 passing tests in its summary even though all nine underlying test files had failed to load. A misleading green counter answers the wrong question for an engineer about to merge.',
    },
    {
      type: 'p',
      text: 'Another early prototype sat at 1,636 lines across 13 files with zero automated tests. Adding tests early can make later changes easier to verify, although the effort depends on the code and its dependencies.',
    },
    {
      type: 'p',
      text: 'In a retired CRM project, a working Rust backend with 71 passing tests sat alongside a legacy Python backend still wired into the container configuration, making service ownership harder to identify when verifying a change.',
    },
    { type: 'h2', text: 'Why fast-built code arrives here early' },
    {
      type: 'p',
      text: 'Features added without checking existing helpers can duplicate rules, such as currency formatting. When teams generate or paste code quickly without reviewing shared modules, those overlaps can accumulate unnoticed.',
    },
    {
      type: 'p',
      text: 'The usual repair makes it worse. Someone adds an abstraction over the four, the abstraction grows options, and a new developer has to learn two layers before they can format a price.',
    },
    { type: 'h2', text: 'Measure first, then fix' },
    {
      type: 'p',
      text: 'The temptation is to open the biggest file and start splitting it. That work is real, but it stays invisible for months and you have no way to show it helped.',
    },
    {
      type: 'p',
      text: 'Take the stopwatch first. Once you can see which of the three parts is eating the week, the fix is usually obvious. A test suite that takes two hours to run is a different problem from a fact stored in four places, and the two have different answers.',
    },
    {
      type: 'p',
      text: 'This command lists the files most frequently changed in the past 90 days:',
    },
    {
      type: 'code',
      text: "git log --since='90 days ago' --name-only --pretty=format: | sort | uniq -c | sort -rn | head -20",
    },
    {
      type: 'p',
      text: 'The list counts appearances in commit history, not time spent. Compare it with your notes on finding, editing and verifying changes before deciding which files deserve attention.',
    },
    { type: 'h2', text: 'What this does not tell you' },
    {
      type: 'p',
      text: 'None of it says whether the product is good, or whether anyone wants it. It can help you understand the work involved in the next change. That is a narrower question, and it is the one that decides whether a project survives once the novelty of launching has worn off.',
    },
    {
      type: 'p',
      text: 'If you want an immediate second opinion on structure before hiring an engineer, SlopCheck Free checks up to 250 public GitHub files or 500 files in a private local ZIP archive directly in your browser without an account and lists which paths were inspected.',
    },
  ],
};

export default post;
