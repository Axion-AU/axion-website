export type ContributorProject = {
  slug: string;
  name: string;
  repoFullName: string;
  repoUrl: string;
  siteHref: string;
  licence: string;
  stack: string;
  summary: string;
  contributingUrl: string;
  scopeNote: string;
};

export type ContributionOpportunity = {
  id: string;
  projectSlug: string;
  projectName: string;
  pathway: 'beginner' | 'experienced';
  issueNumber: number;
  title: string;
  url: string;
  labels: readonly string[];
  summary: string;
};

export type ProjectInPreparation = {
  name: string;
  status: string;
  siteHref: string;
  reason: string;
  openNow: string;
  openNowHref?: string;
  openNowLabel?: string;
};

export type RecognisedContributor = {
  name: string;
  handle: string;
  profileUrl: string;
  contributionSummary: string;
  projectName: string;
};

export const contributorProjects: readonly ContributorProject[] = [
  {
    slug: 'bundlebound',
    name: 'Bundlebound',
    repoFullName: 'Axion-AU/bundlebound',
    repoUrl: 'https://github.com/Axion-AU/bundlebound',
    siteHref: '/bundlebound',
    licence: 'MIT',
    stack: 'Python 3.11+ (standard library core), GitHub Action',
    summary:
      'Deterministic offline verification that quotes, figures, dates, calculations and links in AI-generated Markdown match declared source documents.',
    contributingUrl: 'https://github.com/Axion-AU/bundlebound/blob/main/CONTRIBUTING.md',
    scopeNote: 'MIT-licensed public repository with documented test commands and synthetic fixtures.',
  },
  {
    slug: 'quarantinecheck',
    name: 'QuarantineCheck',
    repoFullName: 'Axion-AU/quarantinecheck',
    repoUrl: 'https://github.com/Axion-AU/quarantinecheck',
    siteHref: '/quarantine-check',
    licence: 'MIT',
    stack: 'Python 3 (standard library only), GitHub Action',
    summary:
      'Offline JUnit XML flaky-test detector and quarantine manifest gate requiring an owner, reason and expiry date for every suppressed failure.',
    contributingUrl: 'https://github.com/Axion-AU/quarantinecheck/blob/main/CONTRIBUTING.md',
    scopeNote: 'MIT-licensed public repository; all features remain free without keys or metering.',
  },
  {
    slug: 'slopcheck-action',
    name: 'Slopcheck Action',
    repoFullName: 'Axion-AU/slopcheck-action',
    repoUrl: 'https://github.com/Axion-AU/slopcheck-action',
    siteHref: '/slopcheck',
    licence: 'MIT',
    stack: 'Node 20+ ES modules (zero runtime dependencies), GitHub Action',
    summary:
      'Composite GitHub Action running structural risk scans on checked-out repositories and posting deterministic findings as pull-request comments.',
    contributingUrl: 'https://github.com/Axion-AU/slopcheck-action',
    scopeNote: 'MIT-licensed public action; note the commercial web service repository itself is kept separate.',
  },
  {
    slug: 'engineering-research',
    name: 'Published Engineering Research',
    repoFullName: 'Axion-AU/axion-website',
    repoUrl: 'https://github.com/Axion-AU/axion-website',
    siteHref: '/research',
    licence: 'Open research scripts & datasets',
    stack: 'Python analysis scripts, CSV and JSON datasets',
    summary:
      'Reproducible public studies, including the 200-repository agent-ready census and the MergeGate 100-repository workflow protection dataset.',
    contributingUrl: 'https://github.com/Axion-AU/axion-website/tree/main/public/research',
    scopeNote: 'Community scope covers the published research datasets and replication scripts, not commercial marketing copy.',
  },
];

export const contributionOpportunities: readonly ContributionOpportunity[] = [
  // Beginner-friendly pathway
  {
    id: 'bundlebound-9',
    projectSlug: 'bundlebound',
    projectName: 'Bundlebound',
    pathway: 'beginner',
    issueNumber: 9,
    title: 'Add synthetic end-to-end example bundles for incident post-mortem and grant budget reports',
    url: 'https://github.com/Axion-AU/bundlebound/issues/9',
    labels: ['good first issue', 'documentation'],
    summary:
      'Create two self-contained synthetic example bundles under examples/ showing both a policy failure (exit 2) and a verified pass (exit 0), with unit tests.',
  },
  {
    id: 'slopcheck-action-5',
    projectSlug: 'slopcheck-action',
    projectName: 'Slopcheck Action',
    pathway: 'beginner',
    issueNumber: 5,
    title: 'Add CONTRIBUTING.md and synthetic Python and Go fixture repositories under test/fixtures/',
    url: 'https://github.com/Axion-AU/slopcheck-action/issues/5',
    labels: ['good first issue', 'documentation'],
    summary:
      'Document local Node test execution and add synthetic Python and Go repository fixtures to verify multi-language test and lockfile checks.',
  },
  {
    id: 'quarantinecheck-10',
    projectSlug: 'quarantinecheck',
    projectName: 'QuarantineCheck',
    pathway: 'beginner',
    issueNumber: 10,
    title: 'Add synthetic jest-junit fixture and parser tests',
    url: 'https://github.com/Axion-AU/quarantinecheck/issues/10',
    labels: ['good first issue', 'documentation'],
    summary:
      'Add a small synthetic jest-junit XML fixture mirroring real Jest output, with parser tests for pass, failure and skipped outcomes.',
  },
  {
    id: 'research-172',
    projectSlug: 'engineering-research',
    projectName: 'Published Engineering Research',
    pathway: 'beginner',
    issueNumber: 172,
    title: 'Independent replication check of the 200-repository agent-ready census',
    url: 'https://github.com/Axion-AU/axion-website/issues/172',
    labels: ['good first issue', 'documentation'],
    summary:
      'Re-run the published Python analysis script against the 2026 repository census data, verify tables and Wilson intervals, and document edge cases.',
  },

  // Experienced contributor pathway
  {
    id: 'bundlebound-10',
    projectSlug: 'bundlebound',
    projectName: 'Bundlebound',
    pathway: 'experienced',
    issueNumber: 10,
    title: 'Add SARIF 2.1.0 output format (--format sarif) for GitHub Code Scanning',
    url: 'https://github.com/Axion-AU/bundlebound/issues/10',
    labels: ['enhancement', 'help wanted'],
    summary:
      'Implement a standard-library SARIF 2.1.0 serialiser in report.py and cli.py while preserving existing exit codes and schema locations.',
  },
  {
    id: 'quarantinecheck-11',
    projectSlug: 'quarantinecheck',
    projectName: 'QuarantineCheck',
    pathway: 'experienced',
    issueNumber: 11,
    title: 'Report non-object manifests as problems and invalid --today / manifest files as clean usage errors',
    url: 'https://github.com/Axion-AU/quarantinecheck/issues/11',
    labels: ['bug', 'help wanted'],
    summary:
      'Stop raw tracebacks for non-object manifest JSON, invalid --today values and unreadable manifest files; report problems or clean usage errors with tests.',
  },
  {
    id: 'quarantinecheck-12',
    projectSlug: 'quarantinecheck',
    projectName: 'QuarantineCheck',
    pathway: 'experienced',
    issueNumber: 12,
    title: 'Use the bare test name when JUnit classname is missing (drop leading ::)',
    url: 'https://github.com/Axion-AU/quarantinecheck/issues/12',
    labels: ['enhancement', 'help wanted'],
    summary:
      'Return the bare testcase name when classname is missing or empty, update the pinned test, and document the migration in the changelog.',
  },
  {
    id: 'quarantinecheck-13',
    projectSlug: 'quarantinecheck',
    projectName: 'QuarantineCheck',
    pathway: 'experienced',
    issueNumber: 13,
    title: 'Add CI workflow running the test suite and demo on push and pull requests',
    url: 'https://github.com/Axion-AU/quarantinecheck/issues/13',
    labels: ['enhancement', 'help wanted'],
    summary:
      'Add a least-privilege GitHub Actions workflow (Python 3.11 to 3.13) running the unit tests and the demo exit-code matrix.',
  },
  {
    id: 'slopcheck-action-8',
    projectSlug: 'slopcheck-action',
    projectName: 'Slopcheck Action',
    pathway: 'experienced',
    issueNumber: 8,
    title: 'Fall back to the newest tool-cache Node (>=20), not only Node 20.x',
    url: 'https://github.com/Axion-AU/slopcheck-action/issues/8',
    labels: ['enhancement', 'help wanted'],
    summary:
      'Select the highest tool-cache Node and verify major version 20 or newer before scanning, keeping the clear error when none exists.',
  },
  {
    id: 'research-173',
    projectSlug: 'engineering-research',
    projectName: 'Published Engineering Research',
    pathway: 'experienced',
    issueNumber: 173,
    title: 'Extend MergeGate public research analysis (analyze.py) for reusable-workflow and matrix edge cases',
    url: 'https://github.com/Axion-AU/axion-website/issues/173',
    labels: ['enhancement', 'help wanted'],
    summary:
      'Improve static enumeration and classification of multi-axis matrices and workflow_call jobs in the MergeGate 100-repo public research script.',
  },
];

export const projectsInPreparation: readonly ProjectInPreparation[] = [
  {
    name: 'MergeGate Scanner',
    status: 'In preparation',
    siteHref: '/mergegate',
    reason:
      'MergeGate is currently delivered as a manual audit while the open-source MIT scanner repository is being prepared for public release.',
    openNow:
      'You can already inspect and contribute to the MergeGate 100-repository workflow protection research script and dataset.',
  },
  {
    name: 'Transport Inequality Engine (TransportMap)',
    status: 'Licence & tracker review',
    siteHref: '/ventures/tie',
    reason:
      'The public TransportMap repository does not yet carry an explicit open-source licence file and mixes civic transit scoring with site funnel tasks.',
    openNow:
      'Our Melton public transport dataset and methodology are open for inspection while we add an explicit licence and clean contributor issues.',
    openNowHref: '/research/melton-transport-accessibility-scores',
    openNowLabel: 'Inspect the Melton transport dataset',
  },
];

// Opt-in public recognition directory. Only populated once external contributors
// have merged contributions and explicitly consented to public listing.
export const recognisedContributors: readonly RecognisedContributor[] = [];
