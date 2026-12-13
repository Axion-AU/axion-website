const DEFAULT_SITE_URL = 'https://axionventures.com.au';
const DEFAULT_ORG_NAME = 'Axion Ventures';

export type EngagementType =
  | 'full-time'
  | 'part-time'
  | 'casual'
  | 'contractor'
  | 'student-placement'
  | 'venture-partnership'
  | 'open-source-community';

export type VacancyStatus = 'open' | 'paused' | 'filled';

export type RemunerationStatus = 'paid' | 'unpaid-vocational' | 'equity-or-revenue-share' | 'voluntary-unpaid';

export type Vacancy = {
  id: string;
  title: string;
  engagementType: EngagementType;
  engagementLabel: string;
  status: VacancyStatus;
  isSalariedEmployment: boolean;
  remuneration: {
    status: RemunerationStatus;
    summary: string;
    currency?: 'AUD';
    minSalary?: number;
    maxSalary?: number;
    unitText?: 'YEAR' | 'HOUR' | 'DAY';
  };
  location: {
    summary: string;
    arrangement: 'remote-au' | 'hybrid-melbourne' | 'on-site-melbourne' | 'global-async';
    country?: string;
    locality?: string;
    region?: string;
  };
  expectations: readonly string[];
  applicationProcess: string;
  applicationHref: string;
  description: string;
  datePosted?: string;
  validThrough?: string;
};

export type CulturePrinciple = {
  number: string;
  title: string;
  body: string;
};

export const workingCulturePrinciples: readonly CulturePrinciple[] = [
  {
    number: '01',
    title: 'Purpose-led, commercially sustainable businesses',
    body: 'Revenue should grow because customers, workers and communities get better outcomes, not because people are locked in or misled. Profit pays for independence and lets us fund patient product development.',
  },
  {
    number: '02',
    title: 'Open-source-first engineering',
    body: 'We adopt maintained open-source software before writing custom equivalents, comply with licences and attribution, and publish verification tools and research datasets where open inspection helps the wider community.',
  },
  {
    number: '03',
    title: 'Evidence over assumptions',
    body: 'We test ideas against real code, real users and reproducible numbers. When data disproves an approach or shows a concept is not ready, we document the gap and change course.',
  },
  {
    number: '04',
    title: 'Responsible AI-assisted software development',
    body: 'AI tools help us explore and draft faster, while engineers remain responsible for architecture, testing, security and verification. We disclose material AI involvement and never pass unreviewed output straight into production.',
  },
  {
    number: '05',
    title: 'Autonomy, transparency and intellectual curiosity',
    body: 'People do their best work with clear goals, direct written communication and room to question assumptions. We publish our operating commitments openly and keep scopes, rates and expectations plain.',
  },
  {
    number: '06',
    title: 'Sustainable working practices',
    body: 'Good engineering comes from steady, focused work rather than chronic crunch or performative hours. Realistic deadlines, written scopes and predictable workloads protect both quality and health.',
  },
  {
    number: '07',
    title: 'Respect for customers, workers and communities',
    body: 'We decline deceptive business models, respect user privacy and portability, pay contractors promptly on agreed terms, and separate paid commercial work cleanly from voluntary open-source participation.',
  },
];

export type EngagementPathway = {
  id: string;
  engagementTypes: readonly EngagementType[];
  title: string;
  remunerationStatus: string;
  locationModel: string;
  expectations: string;
  fairWorkBoundary: string;
  applicationProcess: string;
  href: string;
  ctaLabel: string;
};

export const engagementPathways: readonly EngagementPathway[] = [
  {
    id: 'employment-full-part',
    engagementTypes: ['full-time', 'part-time'],
    title: 'Full-time and part-time employment',
    remunerationStatus: 'Paid salary plus statutory superannuation and National Employment Standards entitlements.',
    locationModel: 'Melbourne hybrid or remote within Australia (Australian Eastern Standard Time overlap).',
    expectations: 'Written position description, clear ownership of engineering or product delivery, and sustainable weekly hours.',
    fairWorkBoundary: 'Offered only when revenue and project pipeline sustain ongoing wages under a formal employment contract.',
    applicationProcess: 'Listed individually under Current opportunities when open; register future interest via the form below.',
    href: '#expressions-of-interest',
    ctaLabel: 'Register future interest',
  },
  {
    id: 'employment-casual',
    engagementTypes: ['casual'],
    title: 'Casual employment',
    remunerationStatus: 'Paid hourly rate including casual loading and superannuation under Australian workplace law.',
    locationModel: 'Melbourne or remote within Australia, depending on the engagement.',
    expectations: 'Irregular or short-notice engineering, research or QA support agreed in advance per shift or sprint.',
    fairWorkBoundary: 'Used for genuinely intermittent workloads with no expectation of ongoing fixed shifts unless converted.',
    applicationProcess: 'Listed under Current opportunities when required; expressions of interest reviewed as capacity opens.',
    href: '#expressions-of-interest',
    ctaLabel: 'Register future interest',
  },
  {
    id: 'independent-contracting',
    engagementTypes: ['contractor'],
    title: 'Independent contracting',
    remunerationStatus: 'Paid commercial fee (day rate or fixed-scope milestone, AUD plus GST where registered).',
    locationModel: 'Remote or Melbourne-based, operating under your own ABN and insurance.',
    expectations: 'Defined deliverables, written scope and rate agreed before work starts, and honest client attribution.',
    fairWorkBoundary: 'Genuine business-to-business contracting for specialists, never disguised employment or unpaid spec work.',
    applicationProcess: 'Submit an expression of interest with your specialty, day rate context or portfolio links.',
    href: '#expressions-of-interest',
    ctaLabel: 'Share contractor details',
  },
  {
    id: 'student-placement',
    engagementTypes: ['student-placement'],
    title: 'Formal student placements',
    remunerationStatus: 'Unpaid only when structured as a lawful vocational placement under the Fair Work Act 2009; otherwise paid.',
    locationModel: 'Melbourne hybrid or supervised remote arrangement aligned with the host institution.',
    expectations: 'Learning-focused supervision, defined educational objectives and zero reliance on the student to replace paid staff.',
    fairWorkBoundary: 'Requires a formal requirement of an authorised Australian university, TAFE or training course with zero entitlement to pay.',
    applicationProcess: 'Coordinated via your institution coordinator or an expression of interest noting your course and placement dates.',
    href: '#expressions-of-interest',
    ctaLabel: 'Enquire about placements',
  },
  {
    id: 'venture-partnership',
    engagementTypes: ['venture-partnership'],
    title: 'Venture partnerships',
    remunerationStatus: 'Negotiated per venture (co-founder equity, revenue share or funded build agreement in writing).',
    locationModel: 'Melbourne or remote within Australia, aligned with customer discovery needs.',
    expectations: 'Domain expertise, shared validation discipline and willingness to test commercial viability before scaling.',
    fairWorkBoundary: 'Written co-venture agreement detailing intellectual property, capital, roles and exit terms from day one.',
    applicationProcess: 'Submit an expression of interest or use the partnership topic on the main contact page.',
    href: '#expressions-of-interest',
    ctaLabel: 'Propose a collaboration',
  },
  {
    id: 'open-source-community',
    engagementTypes: ['open-source-community'],
    title: 'Open-source community contributions',
    remunerationStatus: 'Unpaid, voluntary community participation in public MIT-licensed projects and open research.',
    locationModel: 'Global, asynchronous via public GitHub issues and pull requests.',
    expectations: 'Self-directed participation with no mandatory hours, output quotas or commercial delivery obligations.',
    fairWorkBoundary: 'Strictly separated from commercial client work. Contributions do not replace paid labour or promise employment.',
    applicationProcess: 'Browse open GitHub issues and guidelines directly on the Axion Contributors page.',
    href: '/contributors',
    ctaLabel: 'Visit Axion Contributors',
  },
];

// Active vacancies registry. Leave empty until genuine, funded roles are open.
// Never fabricate vacancies or publish JobPosting schema for unpaid community roles.
export const vacancies: readonly Vacancy[] = [];

export function getActiveVacancies(list: readonly Vacancy[] = vacancies): Vacancy[] {
  return list.filter((item) => item.status === 'open');
}

export function getActiveSalariedVacancies(list: readonly Vacancy[] = vacancies): Vacancy[] {
  return list.filter((item) => item.status === 'open' && item.isSalariedEmployment);
}

function mapEmploymentType(type: EngagementType): string | null {
  switch (type) {
    case 'full-time':
      return 'FULL_TIME';
    case 'part-time':
      return 'PART_TIME';
    case 'casual':
      return 'TEMPORARY';
    case 'contractor':
      return 'CONTRACTOR';
    case 'student-placement':
      return 'INTERN';
    default:
      return null;
  }
}

export function buildJobPostingSchemas(
  list: readonly Vacancy[] = vacancies,
  siteUrl: string = DEFAULT_SITE_URL,
  orgName: string = DEFAULT_ORG_NAME,
): Record<string, unknown>[] {
  return list
    .filter((item) => item.status === 'open' && item.remuneration.status === 'paid')
    .map((item) => {
      const employmentType = mapEmploymentType(item.engagementType);
      const schema: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: item.title,
        description: item.description,
        url: item.applicationHref.startsWith('http')
          ? item.applicationHref
          : new URL(item.applicationHref, siteUrl).toString(),
        hiringOrganization: {
          '@type': 'Organization',
          '@id': `${siteUrl}/#organization`,
          name: orgName,
          sameAs: siteUrl,
        },
        jobLocationType:
          item.location.arrangement === 'remote-au' ? 'TELECOMMUTE' : undefined,
        applicantLocationRequirements: {
          '@type': 'Country',
          name: item.location.country ?? 'Australia',
        },
      };

      if (employmentType) schema.employmentType = employmentType;
      if (item.datePosted) schema.datePosted = item.datePosted;
      if (item.validThrough) schema.validThrough = item.validThrough;

      if (
        item.remuneration.currency &&
        (item.remuneration.minSalary !== undefined || item.remuneration.maxSalary !== undefined)
      ) {
        schema.baseSalary = {
          '@type': 'MonetaryAmount',
          currency: item.remuneration.currency,
          value: {
            '@type': 'QuantitativeValue',
            ...(item.remuneration.minSalary !== undefined
              ? { minValue: item.remuneration.minSalary }
              : {}),
            ...(item.remuneration.maxSalary !== undefined
              ? { maxValue: item.remuneration.maxSalary }
              : {}),
            unitText: item.remuneration.unitText ?? 'YEAR',
          },
        };
      }

      if (item.location.arrangement !== 'remote-au') {
        schema.jobLocation = {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            addressLocality: item.location.locality ?? 'Melbourne',
            addressRegion: item.location.region ?? 'VIC',
            addressCountry: item.location.country ?? 'AU',
          },
        };
      }

      return Object.fromEntries(
        Object.entries(schema).filter(([, value]) => value !== undefined),
      );
    });
}
