import type { Post } from '../types';

const post: Post = {
  slug: 'ai-app-slow-after-launch',
  title: 'Why your app gets slower to change after launch',
  description:
    'Nothing about the software got slower. The work between deciding on a change and knowing it is safe did. Three numbers to measure it, and what a 145-repository read found.',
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
        question: 'What causes an app to get harder to modify even when runtime speed is fine?',
        answer:
          'Runtime latency stays flat while human comprehension and verification work grow. As duplicated rules, fragile configuration, and missing tests accumulate, locating the right code and confirming nothing broke takes longer than typing the edit itself.',
      },
      {
        question: 'How do misleading test suites slow teams down more than having no tests?',
        answer:
          'A test command that reports green counts when test files fail to load gives teams false confidence, causing regressions that only appear after deployment.',
      },
      {
        question: 'Can a static scan diagnose why changes take longer?',
        answer:
          'Automated static checks surface bloated files, duplicated formatting helpers, and missing safety checks straight in the browser. Pairing structural findings with commit history reveals which hot files slow releases down most.',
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
      text: 'Nothing about the software got slower. What grew is the work between deciding on a change and knowing the change is safe. That gap is the whole problem, and it can be measured.',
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
        'Files touched by one change. Count them in the pull request. A one-line change that touches eleven files means one fact is copied eleven times, and the twelfth copy is the one somebody will forget.',
        'Places one fact lives. A price stored in the database, in a config file and in a hardcoded fallback gives three answers to one question. You will not know which one a customer saw.',
      ],
    },
    {
      type: 'p',
      text: 'One change a week is enough. Watch the direction over a full month rather than any single week. If change time keeps climbing across four weeks, address it before it compounds across six months.',
    },
    { type: 'h2', text: 'What the reading turned up' },
    {
      type: 'p',
      text: 'On 3 December we inspected 145 repositories across internal software builds, a partner organisation, and early studio experiments. Six met a baseline bar: the code builds cleanly, automated tests execute and pass, and the codebase models a real domain behind the user interface.',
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
      text: 'Another early prototype sat at 1,636 lines across 13 files with zero automated tests. Adding checks at 1,600 lines is straightforward; waiting until a codebase reaches 20,000 lines makes retrofitting test coverage dramatically slower.',
    },
    {
      type: 'p',
      text: 'In PoliCRM (now retired), a working Rust backend with 71 passing tests sat alongside a legacy Python backend still wired into the container configuration, forcing engineers to verify which service owned each workflow before every edit.',
    },
    { type: 'h2', text: 'Why fast-built code arrives here early' },
    {
      type: 'p',
      text: 'AI-assisted work gets written one feature at a time. Each feature is decided in isolation with no memory of the previous commit, so you end up with four currency formatters. Nothing in the generation step compares new code to old.',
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
      text: 'This command gives you a map of where change time goes in a repository:',
    },
    {
      type: 'code',
      text: "git log --since='90 days ago' --name-only --pretty=format: | sort | uniq -c | sort -rn | head -20",
    },
    {
      type: 'p',
      text: 'The files at the top of that list are where your weeks go. If the first file appears in most of your commits and it is 900 lines long, the output has just given you the change tax for the quarter.',
    },
    { type: 'h2', text: 'What this does not tell you' },
    {
      type: 'p',
      text: 'None of it says whether the product is good, or whether anyone wants it. It says what the next change will cost. That is a narrower question, and it is the one that decides whether a project survives once the novelty of launching has worn off.',
    },
    {
      type: 'p',
      text: 'If you want an immediate second opinion on structure before hiring an engineer, SlopCheck Free checks up to 250 public GitHub files or 500 private local ZIP files directly in your browser without an account and lists which paths were inspected.',
    },
  ],
};

export default post;
