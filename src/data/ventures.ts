export type Venture = {
  slug: string;
  number: string;
  name: string;
  tagline: string;
  status: string;
  statusTone: 'active' | 'hold' | 'archive';
  topic: 'nexus' | 'munchrun';
  description: string;
  problem: string;
  proposal: string;
  economics: string;
  availability: string;
  stack: string[];
  comparison: {
    axis: string;
    defaultMarket: string;
    proposedModel: string;
  }[];
};

export const ventures: Venture[] = [
  {
    slug: 'nexus',
    number: '01',
    name: 'Nexus',
    tagline: 'Shared financial planning and saving for individuals and couples.',
    status: 'In progress',
    statusTone: 'active',
    topic: 'nexus',
    description:
      'A proposed way for individuals and couples to manage money together, build savings and work towards financial independence.',
    problem:
      'Managing money as a household often means piecing together individual bank accounts, spreadsheets and spending trackers. These tools can show where money went while giving people little help planning together or building reserves.',
    proposal:
      'Nexus brings shared planning and saving into one experience while letting people decide which information and decisions they share.',
    economics:
      'We want Nexus to benefit when its customers build savings and become more financially secure. The aim is a commercially sustainable model in which healthier customer balances support the business, without selling user data, running ads, or profiting from household debt.',
    availability:
      'Nexus has no authorisation to take deposits and offers no financial products.',
    stack: ['Shared planning', 'Privacy-preserving design', 'Aligned incentives'],
    comparison: [
      {
        axis: 'Unit of design',
        defaultMarket: 'Single-user account tracking or one-admin household control.',
        proposedModel: 'Shared workspace where each person keeps agency over what they share.',
      },
      {
        axis: 'Revenue alignment',
        defaultMarket: 'Credit referrals, debt interest, advertising or behavioural data.',
        proposedModel: 'Sustainable margin tied to healthier savings and long-term security.',
      },
      {
        axis: 'Access & custody',
        defaultMarket: 'Bank-integrated consumer products requiring financial licences.',
        proposedModel: 'In pre-release development; no banking licence, deposits, or financial products.',
      },
    ],
  },
  {
    slug: 'munchrun',
    number: '02',
    name: 'MunchRun',
    tagline: 'Food delivery designed around living wages and commission-free restaurants.',
    status: 'Delivery concept · Paused',
    statusTone: 'hold',
    topic: 'munchrun',
    description:
      'A proposed food delivery business designed around living wages, commission-free restaurants and fair prices for customers.',
    problem:
      'A food delivery order has to work for three groups at once. Percentage commissions eat into restaurant margins, uneven demand can leave riders with unpredictable pay, and layered fees make the final cost hard for customers to anticipate.',
    proposal:
      'MunchRun would aim to pay delivery workers a living wage, charge restaurants no commission and give customers a clear price for convenient delivery.',
    economics:
      'The business would earn its margin by operating efficiently, with enough orders close together to cover labour and delivery costs at a fair price. Restaurants and riders should benefit as order volume grows.',
    availability:
      'Development is paused. MunchRun currently offers no delivery service.',
    stack: ['Dispatch routing', 'Local batching', 'Transparent pricing'],
    comparison: [
      {
        axis: 'Restaurant margin',
        defaultMarket: 'High percentage commissions that force menu markups or thin margins.',
        proposedModel: 'Zero commission charged to partner restaurants.',
      },
      {
        axis: 'Rider pay',
        defaultMarket: 'Piece-rate variability and unpredictable idle wait times.',
        proposedModel: 'Designed around living wages supported by dense local order batching.',
      },
      {
        axis: 'Customer pricing',
        defaultMarket: 'Layered service fees, markups and opaque surcharges.',
        proposedModel: 'One clear price; currently paused and offering no delivery service.',
      },
    ],
  },
];

export type CurrentWork = {
  name: string;
  note: string;
  availability?: string;
  href?: string;
};

export const currentWork: CurrentWork[] = [
  {
    name: 'Nexus',
    note: 'Shared financial planning and saving for individuals and couples.',
    availability: 'Nexus has no authorisation to take deposits and offers no financial products.',
    href: '/ventures/nexus',
  },
  {
    name: 'Forge',
    note: 'In active development.',
    href: '/ventures/forge',
  },
  {
    name: 'Zetto',
    note: 'Japanese language learning through reading, writing and speech.',
    href: '/ventures/zetto',
  },
];

export const sharedFoundation =
  'All three build on Axion’s shared adaptive coaching engine, which manages personalised progress tracking and goal adjustments while keeping each venture’s domain workflows separate.';

export type PastVentureSection = {
  heading: string;
  body: string[];
  links?: { label: string; href: string; external?: boolean }[];
};

export type PastVenture = {
  slug: string;
  routeSlug: string;
  name: string;
  label: string;
  year: string;
  status: string;
  summary: string;
  seoDescription: string;
  evidence: string[];
  sections: PastVentureSection[];
  href?: string;
  linkLabel?: string;
};

export const pastVentures: PastVenture[] = [
  {
    slug: 'tie',
    routeSlug: 'tie',
    name: 'Transport Inequality Engine',
    label: 'Civic tech · Live',
    year: '2026',
    status: 'Live in production',
    summary:
      'A full-corpus scoring engine for Melbourne public transport, built on the complete PTV GTFS dataset and deployed publicly as a live accessibility tool.',
    seoDescription:
      'Explore the methodology and public transport accessibility tooling developed for Melbourne.',
    evidence: ['Rust', 'TypeScript', 'Leaflet', 'PTV GTFS open data'],
    href: 'https://transportscore.fusionparty.org.au',
    linkLabel: 'transportscore.fusionparty.org.au',
    sections: [
      {
        heading: 'Live deployment',
        body: [
          'Every Melbourne public transport stop (train, tram and bus alike) is scored 0 to 100 from the full PTV GTFS corpus. The engine is deployed publicly as Fusion Transport Score.',
        ],
        links: [
          {
            label: 'Open Fusion Transport Score',
            href: 'https://transportscore.fusionparty.org.au',
            external: true,
          },
          {
            label: 'Read the published methodology',
            href: 'https://transportscore.fusionparty.org.au/methodology',
            external: true,
          },
          {
            label: 'Victorian Public Transport Accessibility Briefs',
            href: '/transport-accessibility-report',
          },
        ],
      },
      {
        heading: 'How the scoring engine works',
        body: [
          'Full-corpus GTFS processing: a Rust pipeline ingests the complete PTV GTFS feed without sampling a subset of routes.',
          'Suburb-level aggregation & dasymetric population modelling: scores are weighted by residential land use so well-served train corridors do not mask poorly served residential pockets.',
          'Route-level & orbital accessibility: measures individual route performance and suburb-to-suburb orbital connections alongside CBD-radial trips.',
          'Privacy architecture & reproducibility: address lookups run via OpenStreetMap Nominatim without storing addresses, and every score uses a timestamped GTFS snapshot.',
        ],
      },
    ],
  },
  {
    slug: 'zetto',
    routeSlug: 'zetto',
    name: 'Zetto',
    label: 'Current venture',
    year: '2026',
    status: 'In progress',
    summary: 'A Japanese language learning product built around reading, writing and speech.',
    seoDescription: 'A Japanese language learning product currently in progress at Axion Ventures.',
    evidence: ['Real-time voice interfaces', 'TypeScript', 'Speech interfaces'],
    sections: [
      {
        heading: 'Practise producing Japanese',
        body: [
          'Recognising a word in a multiple-choice quiz and recalling it mid-conversation are different skills. Zetto centres on reading, writing, and live speech production so learners practise retrieving Japanese under real conversational prompts.',
          'Along with Nexus and Forge, Zetto builds on Axion’s shared adaptive coaching engine for learner progression while keeping its Japanese curriculum and voice interface specific to language learning.',
        ],
      },
    ],
  },
  {
    slug: 'magnetlab',
    routeSlug: 'magnetlab',
    name: 'MagnetLab',
    label: "Founder's experience · Before Axion",
    year: 'Before Axion',
    status: 'Prior professional experience',
    summary:
      'Several years of software engineering and technical leadership before Ethan Cornwill founded Axion Ventures.',
    seoDescription:
      'Ethan Cornwill’s software engineering and technical leadership background prior to founding Axion Ventures.',
    evidence: ['Software engineering', 'Technical leadership'],
    sections: [
      {
        heading: 'Engineering background before Axion',
        body: [
          'Before founding Axion Ventures, Ethan Cornwill spent several years at MagnetLab in software engineering and technical leadership roles.',
          'The delivery habits, incident discipline, and architecture standards built during that period carry directly into how Axion runs client engagements today.',
        ],
      },
    ],
  },
  {
    slug: 'merry-berry-acai',
    routeSlug: 'merry-berry-acai',
    name: 'Merry Berry Açaí',
    label: 'Case study · Past project',
    year: '2023',
    status: 'Archived',
    summary: 'A student engineering project that became a practical lesson in ownership, incentives, and remote delivery.',
    seoDescription: 'A past student project and case study in remote collaboration and ownership.',
    evidence: ['Remote team', 'Incentive design', 'University project'],
    sections: [
      {
        heading: 'What happened',
        body: [
          'A distributed student team built and shipped an application remotely without dedicated management. While the software shipped, uneven incentives and diffuse accountability slowed coordination midway through delivery.',
        ],
      },
      {
        heading: 'What it taught',
        body: [
          'In remote engineering teams, explicit ownership, clear deliverables, and aligned incentives matter as much as code quality. That experience directly shaped how Axion structures accountability on client projects.',
        ],
      },
    ],
  },
];

export type ArchiveEntry = {
  slug: string;
  route?: string;
  name: string;
  year: string;
  summary: string;
  status: string;
  evidence: string[];
  href?: string;
  linkLabel?: string;
};

export const archive: ArchiveEntry[] = [
  {
    slug: 'transport-inequality-engine',
    route: '/ventures/tie',
    name: 'Transport Inequality Engine',
    year: '2026',
    summary:
      'A public tool that scores every public transport stop in Victoria for access, frequency and connectivity. It uses the state’s GTFS data and publishes its method so the results can be checked.',
    status: 'Live',
    evidence: ['Rust', 'TypeScript', 'Leaflet', 'GTFS open data'],
    href: 'https://transportscore.fusionparty.org.au',
    linkLabel: 'transportscore.fusionparty.org.au',
  },
  {
    slug: 'policrm',
    name: 'PoliCRM',
    year: '2025',
    summary:
      'A tool built in 48 hours to check party membership records against electoral rolls, replacing a manual spreadsheet process. Now retired.',
    status: 'Delivered',
    evidence: ['Python', 'FastAPI', 'Selenium', 'React'],
  },
  {
    slug: 'merry-berry-acai',
    route: '/ventures/merry-berry-acai',
    name: 'Merry Berry Açaí',
    year: '2023',
    summary:
      'A remote student project that shaped Axion’s focus on clear structure and aligned incentives.',
    status: 'Archived',
    evidence: ['Remote collaboration', 'Incentive design'],
  },
];
