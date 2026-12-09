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
      text: 'One change a week is enough. The trend is the finding, not the number. Something that climbs for a month is a decision you want to make before it has climbed for six.',
    },
    { type: 'h2', text: 'What the reading turned up' },
    {
      type: 'p',
      text: 'On 3 December we read 145 repositories across our own ventures, a partner organisation and personal projects. Six met a bar that ought to be low. The code builds, the tests run, and it implements a domain rather than a screen with data behind it.',
    },
    {
      type: 'p',
      text: 'Most of the rest were prototypes and abandoned ideas, which is what a personal GitHub account looks like. The useful part is the near misses and what they had in common.',
    },
    {
      type: 'p',
      text: 'Nexus, one of ours, had a Jest suite where all nine test files failed to load. The run still printed a count of 149 passing tests. A number like that is worse than no number. It answers a question for you, and the answer is wrong.',
    },
    {
      type: 'p',
      text: 'zetto was 1,636 lines across 13 files with no tests. That is small enough to be cheap today. Nothing in it prevents 20,000 lines with no tests in two years, and the first test gets more expensive every week it is postponed.',
    },
    {
      type: 'p',
      text: 'PoliCRM had the opposite fault. A working Rust backend with 71 passing tests, and a legacy Python backend still in the compose file. Two backends are two answers to what the software does, so every change starts with a question that has nothing to do with the change.',
    },
    { type: 'h2', text: 'Why fast-built code arrives here early' },
    {
      type: 'p',
      text: 'AI-assisted work gets written one feature at a time. Each feature is decided on its own, with no memory of the last one, so you end up with four currency formatters. That is not a flaw in the tool. It is what the work looks like when nothing in the process compares new code to old.',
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
      text: 'If you want a second opinion before hiring anyone, SlopCheck reads a public repository and reports the structural things that make change expensive. It samples at most 40 files and cannot see what it did not read. Every finding states that limit. The scan is free and needs no account.',
    },
  ],
};

export default post;
