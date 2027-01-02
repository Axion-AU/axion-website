export type StatusTone = 'active' | 'hold' | 'archive';

export type PortfolioVenture = {
  slug: string;
  name: string;
  proposition: string;
  status: string;
  statusTone: StatusTone;
  availability: string;
  href: string;
  external?: boolean;
};

export const liveVentures: PortfolioVenture[] = [
  {
    slug: 'tie',
    name: 'Transport Inequality Engine',
    proposition: 'Explore public transport scores across Victoria with Fusion Transport Score.',
    status: 'Live',
    statusTone: 'active',
    availability: 'Live. Open Fusion Transport Score. Read the published methodology.',
    href: '/ventures/tie',
  },
];

export const developingVentures: PortfolioVenture[] = [
  {
    slug: 'nexus',
    name: 'Nexus',
    proposition: 'Plan shared financial goals while choosing what you share.',
    status: 'In development',
    statusTone: 'active',
    availability: 'In development. No account is available to open.',
    href: 'https://nexus.axionventures.com.au/',
    external: true,
  },
  {
    slug: 'aometry',
    name: 'Aometry',
    proposition: 'An operating system for autonomous businesses.',
    status: 'In development',
    statusTone: 'active',
    availability: 'In development. Not available for sign-up.',
    href: 'https://aometry.axionventures.com.au/',
    external: true,
  },
  {
    slug: 'forge',
    name: 'Forge',
    proposition: 'Shape a training plan around your goals, equipment and available time.',
    status: 'In development',
    statusTone: 'active',
    availability: 'In development. Not open for sign-up.',
    href: '/ventures/forge',
  },
];

export const pausedVentures: PortfolioVenture[] = [
  {
    slug: 'zetto',
    name: 'Zetto',
    proposition: 'Explore Japanese practice that asks learners to find their own words.',
    status: 'Paused',
    statusTone: 'hold',
    availability: 'Paused. No public product is available.',
    href: '/ventures/zetto',
  },
];

// Homepage tiles stay to the three ventures that do not yet have their own
// landing page, plus the live transport tool rendered separately.
export const currentWork: PortfolioVenture[] = [
  ...developingVentures.filter((item) => item.slug !== 'aometry'),
  ...pausedVentures,
];

export type Venture = {
  slug: string;
  number: string;
  name: string;
  tagline: string;
  status: string;
  statusTone: StatusTone;
  topic: 'nexus' | 'munchrun';
  description: string;
  problem: string;
  proposal: string;
  economics: string;
  availability: string;
  stack: string[];
};

export const ventures: Venture[] = [
  {
    slug: 'nexus',
    number: '01',
    name: 'Nexus',
    tagline: 'Plan shared financial goals while choosing what you share.',
    status: 'In development',
    statusTone: 'active',
    topic: 'nexus',
    description:
      'Nexus is in development for shared financial planning and saving, with control over what information each person shares.',
    problem:
      'Saving for a home, building a buffer or planning a shared expense can mean working across separate accounts and spreadsheets. Nexus is being built around those shared decisions and the goals behind them.',
    proposal:
      'People should be able to plan together without giving up control over every part of their financial life. Nexus is designed to let each person choose what information and decisions they share.',
    economics:
      'Nexus aims to help customers build savings without selling user data, running ads or profiting from household debt.',
    availability:
      'Nexus is in development. You cannot open an account. Nexus is not a bank, is not authorised to accept deposits and offers no financial products.',
    stack: ['Shared planning', 'User-controlled sharing'],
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
      'A paused food delivery concept designed around living wages, commission-free restaurants and fair prices. No delivery service is currently available.',
    problem:
      'A food delivery model has to work for restaurants, delivery workers and customers. Restaurant costs, variable demand and delivery fees can affect what each group earns or pays, so the proposed model would need to balance all three.',
    proposal:
      'MunchRun would aim to pay delivery workers a living wage, charge restaurants no commission and give customers a clear price for convenient delivery.',
    economics:
      'The business would earn its margin by operating efficiently, with enough orders close together to cover labour and delivery costs at a fair price. Whether this would provide fair wages and affordable prices remains to be tested.',
    availability:
      'Development is paused. MunchRun currently offers no delivery service.',
    stack: ['Dispatch routing', 'Local batching', 'Transparent pricing'],
  },
];

export const transportVenture = {
  slug: 'tie',
  routeSlug: 'tie',
  name: 'Transport Inequality Engine',
  status: 'Live',
  summary:
    'See how public transport serves Victorian communities with Fusion Transport Score, a live tool built from Public Transport Victoria timetable data.',
  seoDescription:
    'Explore Fusion Transport Score, a live tool that scores Victorian public transport stops using Public Transport Victoria timetable data and a published methodology.',
  href: 'https://transportscore.fusionparty.org.au',
  methodologyHref: 'https://transportscore.fusionparty.org.au/methodology',
  linkLabel: 'transportscore.fusionparty.org.au',
  evidence: [
    'Rust',
    'TypeScript',
    'Leaflet',
    'Public Transport Victoria (PTV) General Transit Feed Specification (GTFS) open data',
  ],
  sections: [
    {
      heading: 'How the scoring engine works',
      body: [
        'Full-corpus General Transit Feed Specification (GTFS) processing: a Rust pipeline ingests the complete PTV GTFS feed without sampling a subset of routes.',
        'Suburb-level aggregation & dasymetric population modelling: scores are weighted by residential land use so well-served train corridors do not mask poorly served residential pockets.',
        'Route-level & orbital accessibility: measures individual route performance and suburb-to-suburb orbital connections alongside CBD-radial trips.',
        'Reproducibility: scores use a dated General Transit Feed Specification (GTFS) timetable snapshot. The tool sends address queries to OpenStreetMap Nominatim for lookup. See the provider’s usage policy for information about its handling of requests.',
      ],
      links: [
        {
          label: 'Victorian Public Transport Accessibility Briefs',
          href: '/transport-accessibility-report',
        },
      ],
    },
  ],
};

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
    slug: 'magnetlab',
    routeSlug: 'magnetlab',
    name: 'Ethan Cornwill’s background at MagnetLab',
    label: 'Founder’s prior employment',
    year: 'Before Axion',
    status: 'Prior professional experience',
    summary:
      'MagnetLab is a technology company where Ethan Cornwill worked in software engineering and technical leadership roles before founding Axion Ventures.',
    seoDescription:
      'Ethan Cornwill’s software engineering and technical leadership background at MagnetLab before founding Axion Ventures.',
    evidence: ['Software engineering', 'Technical leadership'],
    sections: [
      {
        heading: 'Prior employment before Axion',
        body: [
          'MagnetLab is not an Axion Ventures product or client engagement. Before founding Axion Ventures, Ethan Cornwill worked at MagnetLab in software engineering and technical leadership roles.',
          'Specific employment dates and internal project details remain private. Read About Axion for how the studio works today.',
        ],
        links: [
          {
            label: 'About Axion Ventures',
            href: '/about',
          },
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
    summary: 'A 2023 university project in which a remote student team built and shipped an application; the archived account focuses on how the team worked.',
    seoDescription: 'A past student project and case study in remote collaboration and ownership.',
    evidence: ['Remote team', 'University project'],
    sections: [
      {
        heading: 'What happened',
        body: [
          'A distributed student team built and shipped the application remotely without dedicated management. The archived project record does not describe the application’s intended users or features.',
        ],
      },
      {
        heading: 'What it taught',
        body: [
          'Looking back, the team’s account suggests that clear ownership and deliverables helped the remote team coordinate its work; this was not formally measured.',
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
      'A 2023 university project in which a remote student team built and shipped an application.',
    status: 'Archived',
    evidence: ['Remote student team', 'University project'],
  },
];
