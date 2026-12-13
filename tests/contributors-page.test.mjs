import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  contributionOpportunities,
  contributorProjects,
  recognisedContributors,
} from '../src/data/contributors.ts';

const page = readFileSync(new URL('../src/pages/contributors.astro', import.meta.url), 'utf8');

test('Contributors page covers mission, projects, pathways, guidelines, Fair Work boundary, CoC, recognition and mailing list', () => {
  assert.ok(page.includes('Axion Contributors.'));
  assert.ok(page.includes('Active public projects.'));
  assert.ok(page.includes('Open contribution opportunities.'));
  assert.ok(page.includes('Beginner-friendly pathway'));
  assert.ok(page.includes('Experienced contributor pathway'));
  assert.ok(page.includes('Straightforward onboarding and stewardship.'));
  assert.ok(page.includes('Code of conduct'));
  assert.ok(page.includes('Fair Work boundary'));
  assert.ok(page.includes('for-profit business'));
  assert.ok(page.includes('Credited only with your consent.'));
  assert.ok(page.includes('<NewsletterForm source="contributors" variant="full" />'));
  assert.ok(page.includes('href="/careers"'));
  assert.ok(!page.includes('\u2014'), 'Contributors page must not use em dashes');
});

test('Contributors page carries CollectionPage + FAQPage schema without JobPosting or duplicate BreadcrumbList', () => {
  assert.ok(page.includes("'@type': 'CollectionPage'"));
  assert.ok(page.includes("'@type': 'FAQPage'"));
  assert.ok(page.includes('breadcrumbs={['));
  assert.ok(!page.includes("'@type': 'JobPosting'"));
  assert.ok(!page.includes("'@type': 'BreadcrumbList'"));
});

test('Contributors data directory verifies licensing and links only real GitHub issues', () => {
  assert.ok(contributorProjects.length >= 4);
  for (const project of contributorProjects) {
    assert.ok(project.repoUrl.startsWith('https://github.com/Axion-AU/'));
    assert.ok(project.licence.length > 0);
  }

  const beginner = contributionOpportunities.filter((item) => item.pathway === 'beginner');
  const experienced = contributionOpportunities.filter((item) => item.pathway === 'experienced');
  assert.ok(beginner.length >= 3);
  assert.ok(experienced.length >= 4);

  for (const issue of contributionOpportunities) {
    assert.match(issue.url, /^https:\/\/github\.com\/Axion-AU\/[A-Za-z0-9_.-]+\/issues\/\d+$/);
  }

  // Launch cohort must not fabricate contributors.
  assert.equal(recognisedContributors.length, 0);
});

test('Social proof data behind the merged-contributions section is internally consistent', () => {
  const data = JSON.parse(
    readFileSync(new URL('../src/data/social-proof.json', import.meta.url), 'utf8'),
  );
  // The feed is capped for display; all-time totals come from the full
  // contributor and repository records, not the capped feed.
  assert.equal(data.recentMerges.length, Math.min(data.totals.externalMergedPrs, 50));
  assert.equal(data.totals.externalContributors, data.contributors.length);
  assert.ok(
    data.contributors.every((c) => c.login !== 'finneh4249'),
    'owner account must not count as external',
  );
  const reposWithMerges = data.repositories.filter((r) => r.externalMergedPrs > 0).length;
  assert.equal(data.totals.repositoriesWithExternalMerges, reposWithMerges);
  const contributorMerges = data.contributors.reduce((sum, c) => sum + c.merges, 0);
  assert.equal(contributorMerges, data.totals.externalMergedPrs);
  for (const merge of data.recentMerges) {
    assert.ok(
      merge.url.startsWith('https://github.com/Axion-AU/'),
      `unverifiable merge link: ${merge.url}`,
    );
    assert.ok(merge.mergedAt, 'merge must carry a timestamp');
  }
  assert.ok(page.includes('Recent merged changes.'));
  assert.ok(page.includes('OpenSourceActivity variant="expanded"'));
});
