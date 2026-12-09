import type { Post } from '../types';

const post: Post = {
  slug: 'slopcheck-worked-codebase-evidence',
  title: 'Independent benchmark calibration across 1,230 Python cases, JS/TS security suites and open-source apps',
  description:
    'Calibration and held-out validation results for SlopCheck v4.3.0 across OWASP BenchmarkPython, labelled JS/TS CWE suites, Quality Clouds AI-code priors, real-world open-source repositories and non-security quality checks.',
  date: '2026-12-09',
  category: 'Research',
  readingMinutes: 8,
  targetQuery: 'AI code quality assessment benchmark accuracy',
  blocks: [
    {
      type: 'p',
      text: 'Static analysers earn credibility only when their detection limits are tested against labelled ground truth and mature production repositories. For SlopCheck v4.3.0, we separated external evidence into four distinct tiers: aggregate empirical priors from public AI-generated repositories, standards scope boundaries, stratified calibration and held-out security benchmarks, and real-world open-source comparisons between the Free browser scanner and the Paid full-tree engine.',
    },
    {
      type: 'h2',
      text: '1. Separating empirical priors, standards boundaries and labelled benchmarks',
    },
    {
      type: 'p',
      text: 'Aggregate industry studies tell us which defect patterns appear frequently in AI-assisted software, while per-file benchmark suites measure whether a detector catches real vulnerabilities without drowning teams in false alarms. We keep those evidence sources strictly separated:',
    },
    {
      type: 'ul',
      items: [
        'Empirical base-rate prior only: qualityclouds/state-of-ai-code-2026 (revision 78b2fb34, CC-BY-4.0) covers 424 AI-generated public repositories, 21,632,176 LOC and 346,944 issues, reporting a 14% leaked-secrets rate and 87% security-findings rate (99% on Lovable projects, 98% on Supabase-backed apps versus 77% on non-Supabase projects). Because these figures are anonymised repository-level aggregates, we use them solely to prioritise check families rather than claiming them as per-line test cases.',
        'NIST SAMATE SARD scope boundary: official NIST SARD suites target C, C++, Java, PHP and C#, with no official JavaScript, TypeScript or Python test suites. We fill that gap with a 44-case JS/TS CWE suite alongside OWASP BenchmarkPython.',
        'OWASP BenchmarkJava scope boundary: revision cf1a3e95 (GPL-2.0) requires Java compiler taint tracking outside our JS/TS and Python engine, so Java repositories receive an explicit partial-coverage notice in scan reports.',
      ],
    },
    {
      type: 'h2',
      text: '2. Before and after calibration on OWASP BenchmarkPython (1,230 cases)',
    },
    {
      type: 'p',
      text: 'We pinned OWASP-Benchmark/BenchmarkPython at revision f1291485 (GPL-3.0, 1,230 cases across 14 CWE categories) and partitioned expectedresults-0.1.csv into a deterministic 70% calibration split (861 cases) and a 30% held-out validation split (369 cases) stratified by category and true vulnerability label (held-out manifest SHA-256 1d098049). GPL benchmark files are fetched at evaluation time into a gitignored cache rather than vendored into the SlopCheck repository.',
    },
    {
      type: 'p',
      text: 'Baseline measurement showed 0% recall (0/317 calibration, 0/135 held-out) because the earlier engine had no dedicated Python AST/pattern security scanner. Adding the pure-JavaScript Python security module in src/engine/scanners/python-security.js raised performance across both splits with zero disagreements across 30 Free vs Paid spot checks:',
    },
    {
      type: 'ul',
      items: [
        'Calibration split (861 cases, 115 ms): all 14 categories reached 78.23% TPR (248/317), 19.67% FPR (107/544), 69.86% precision, 21.77% FNR and +0.5856 Youden Index. Across the 10 supported categories (665 cases), recall reached 98.80% (248/251) at 25.85% FPR (+0.7296 Youden Index).',
        'Held-out validation split (369 cases, 74 ms): all 14 categories reached 78.52% TPR (106/135), 15.81% FPR (37/234), 74.13% precision, 21.48% FNR and +0.6271 Youden Index. Across the 10 supported categories (285 cases), recall reached 98.15% (106/108) at 20.90% FPR (+0.7724 Youden Index).',
        'Error analysis: four unsupported categories (CWE-90 LDAP injection, CWE-501 trust boundary, CWE-643 XPath injection and CWE-611 XXE) account for almost all false negatives, while non-zero false positives reflect BenchmarkPython dead branches and overwritten-container dataflow decoys that require full inter-procedural taint analysis.',
      ],
    },
    {
      type: 'h2',
      text: '3. Before and after on the 44-case JS/TS CWE benchmark',
    },
    {
      type: 'p',
      text: 'Across nine high-impact CWE families (CWE-22, CWE-78, CWE-79, CWE-89, CWE-94, CWE-328, CWE-601, CWE-798 and CWE-918), baseline measurement found only 42.86% recall (6/14) on the 26-case calibration split and 30.00% recall (3/10) on the 18-case held-out split. Upgrading SlopCheck semantic AST and deep-pattern checks for dynamic SQL concatenation, weak MD5/SHA-1 hashes, open redirects, SSRF fetch sinks, path traversal and split secret strings eliminated missed defects without false alarms:',
    },
    {
      type: 'ul',
      items: [
        'Calibration (26 cases: 14 vulnerable, 12 safe controls): moved from 42.86% to 100.00% recall (14/14) with 0.00% FPR (0/12), 100.00% precision and +1.0000 Youden Index (127 ms Free browser, 2,571 ms Paid engine).',
        'Held-out (18 cases: 10 vulnerable, 8 safe controls): moved from 30.00% to 100.00% recall (10/10) with 0.00% FPR (0/8), 100.00% precision and +1.0000 Youden Index (15 ms Free browser, 1,540 ms Paid engine).',
      ],
    },
    {
      type: 'h2',
      text: '4. Non-security quality pillars across architecture, design, copy and simplicity',
    },
    {
      type: 'p',
      text: 'Code security is only one quarter of what breaks vibe-coded products. We maintain 16 paired fixtures (8 calibration, 8 held-out) across Architecture and Maintainability, Interface Design, Copywriting, and Product Simplicity. Each pillar pairs a flawed fixture with a clean control. On both splits in v4.3.0, SlopCheck scored 4 true positives, 0 false positives, 0 false negatives and 4 true negatives (100% precision and recall; 1,251 ms on the held-out suite).',
    },
    {
      type: 'h2',
      text: '5. Free browser scan vs Paid full-tree engine on real open-source apps',
    },
    {
      type: 'p',
      text: 'Synthetic benchmarks alone test patterns in isolation. Running both engines against pinned real repositories verifies how browser file caps interact with large applications and confirms zero false positives on idiomatic libraries:',
    },
    {
      type: 'ul',
      items: [
        'expressjs/express (commit 43fca52d, MIT, 216 paths): Free browser inspected 146/216 files (67.6%, 103 ms) with 0 security findings; Paid engine inspected 216/216 files (100.0%, 384 ms) with 0 confirmed security defects.',
        'pallets/flask (commit 49943b5a, BSD-3-Clause, 236 paths): earlier builds flagged 6 false-positive generic API keys inside .rst documentation and misclassified Python eval() in flask/cli.py. Extending documentation-aware triage to docs/*.rst and scoping JS HTML checks away from Python files brought both Free (87/236 files, 36.9%, 37 ms) and Paid (231/236 text files, 97.9%, 488 ms) to 0 security false positives.',
        'juice-shop/juice-shop (commit 9fdb1f8f, MIT, 1,500 tree paths): the Free browser scanner capped at 250/1,500 paths (16.7%, 20.34 s browser traversal) and surfaced 7 confirmed plus 1 inferred findings across CWE-79, CWE-89, CWE-94 and CWE-328. The Paid full-tree engine analysed 1,206 text files (80.4% of paths including binary exclusions, 5.84 s) and uncovered 23 confirmed defects plus 32 inferred risks across seven CWE classes including CWE-22, CWE-798 and CWE-918.',
      ],
    },
    {
      type: 'h2',
      text: '6. Reproducibility and scope boundaries',
    },
    {
      type: 'p',
      text: 'Strong deterministic analysis covers TypeScript, JavaScript, Astro, Python and CSS. Go, Rust, C, C++, C#, Java, Ruby, PHP and Shell receive partial coverage notices in reports, and runtime exploitability, live infrastructure permissions and domain business logic remain out of scope for static analysis.',
    },
    {
      type: 'p',
      text: 'All offline fixtures run via node scripts/eval-benchmark.mjs --mode=smoke, and the full pinned external evaluation writes fresh metrics to public/benchmarks/results.json via --mode=full. Live methodology tables and downloadable JSON results are published at slopcheck.axionventures.com.au/methodology/.',
    },
  ],
};

export default post;
