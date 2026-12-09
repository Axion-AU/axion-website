import type { Post } from '../types';

const post: Post = {
  slug: 'slopcheck-worked-codebase-evidence',
  title: 'How SlopCheck separates real codebase defects from false positives: worked evidence',
  description:
    'Reproducible benchmark results, calibration fixtures, and explicit coverage limits behind SlopCheck engine v4.2.0—showing what static analysis establishes and where it stops.',
  date: '2026-12-09',
  category: 'Research',
  readingMinutes: 6,
  targetQuery: 'AI code quality assessment methodology',
  blocks: [
    {
      type: 'p',
      text: 'Automated code scanners lose trust quickly when they flood a developer with noisy style warnings or claim a clean score proves an application is secure. Instead of publishing unverified aggregate statistics, we document the exact calibration fixtures, pinned public repositories and explicit boundaries that govern SlopCheck.',
    },
    {
      type: 'h2',
      text: '1. Calibration against paired defect and remediation fixtures',
    },
    {
      type: 'p',
      text: 'In SlopCheck engine v4.2.0, the offline smoke benchmark evaluates four synthetic vulnerable-and-remediated JavaScript and TypeScript pairs targeting high-impact defect classes: command injection (CWE-78), hardcoded fallback credentials (CWE-798), manifest path traversal (CWE-22) and unsafe HTML injection (CWE-79).',
    },
    {
      type: 'p',
      text: 'Across that smoke suite, the deterministic AST and pattern detectors recorded 4 true positives, 0 false positives, 0 false negatives and 4 true negatives (4/4 paired remediations passing in 473 ms). Those four pairs test deterministic detector precision on specific patterns; they are explicitly labelled as a smoke check, not full OWASP Benchmark certification.',
    },
    {
      type: 'h2',
      text: '2. Avoiding false alarms on mature open-source code',
    },
    {
      type: 'p',
      text: 'A scanner calibrated only on broken prototypes often misflags idiomatic library code. To guard against false positives, SlopCheck pins mature public open-source references at exact commit SHAs—including expressjs/express at commit 43fca52d28a422c8be48fd489cbd4f2d6152bab6.',
    },
    {
      type: 'p',
      text: 'Inspecting 213 files across that pinned Express revision yielded 0 AST-confirmed defects and 2 AST-inferred risks—demonstrating that idiomatic middleware patterns do not trigger noisy critical alerts.',
    },
    {
      type: 'h2',
      text: '3. Multi-repository boundary checks on connected apps',
    },
    {
      type: 'p',
      text: 'Many AI-assisted products split into separate frontend and backend repositories. Scanning them independently misses cross-repository dependency drift and mismatched environment contracts. Our pinned multi-repo benchmark pairs Aometry/Aometry (4fe2422c) with Fusion-Party-Aus/aometry-repo (f4fe2920) to verify cross-repo attribution preserving exact repo, file path and line numbers.',
    },
    {
      type: 'h2',
      text: '4. Explicit language coverage and honest limits',
    },
    {
      type: 'ul',
      items: [
        'Strong deterministic coverage: TypeScript, JavaScript, Astro, Python and CSS.',
        'Partial coverage (reported explicitly in scan results): Go, Rust, C, C++, C#, Java, Ruby, PHP and Shell.',
        'Out of scope for static scans: runtime exploitability across deployed infrastructure, live database permissions inside managed dashboards and business-logic flaws requiring domain context.',
      ],
    },
    {
      type: 'p',
      text: 'External research datasets such as Quality Clouds (State of AI Code 2026, CC-BY-4.0, 424 AI-generated projects) inform which failure modes we prioritise checking—without extrapolating third-party figures onto your repository. Every SlopCheck report cites the files inspected, what was skipped and why.',
    },
  ],
};

export default post;
