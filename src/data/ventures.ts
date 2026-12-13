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
      'Nexus aims to help customers build savings without selling user data, running ads or profiting from household debt. Its pricing and revenue model are still being developed.',
    availability:
      'Nexus has no authorisation to take deposits and offers no financial products.',
    stack: ['Shared planning', 'User-controlled sharing', 'Pricing in development'],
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
    note: 'A personal training program that adapts to a person’s goals, equipment and available days. In active development.',
    href: '/ventures/forge',
  },
  {
    name: 'Zetto',
    note: 'Japanese language learning through reading, writing and speech.',
    href: '/ventures/zetto',
  },
];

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
      'Explore public transport access with Fusion Transport Score, a live tool built using Public Transport Victoria (PTV) timetable data.',
    seoDescription:
      'Explore the methodology and public transport accessibility tooling developed for Melbourne.',
    evidence: ['Rust', 'TypeScript', 'Leaflet', 'Public Transport Victoria (PTV) General Transit Feed Specification (GTFS) open data'],
    href: 'https://transportscore.fusionparty.org.au',
    linkLabel: 'transportscore.fusionparty.org.au',
    sections: [
      {
        heading: 'Live deployment',
        body: [
          'Fusion Transport Score scores Victorian public transport stops from 0 to 100 using Public Transport Victoria timetable data. A score of 100 represents frequent services throughout the day, seven days a week. The published methodology explains the measures and their limits.',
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
          'Reproducibility: scores use a dated General Transit Feed Specification (GTFS) timetable snapshot. The tool sends address queries to OpenStreetMap Nominatim for lookup. See the provider’s usage policy for information about its handling of requests.',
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
    seoDescription: 'Zetto is a Japanese language learning product in development at Axion Ventures, focused on reading, writing and speaking.',
    evidence: ['Real-time voice interfaces', 'TypeScript', 'Speech interfaces'],
    sections: [
      {
        heading: 'Practise producing Japanese',
        body: [
          'Recognising a word in a multiple-choice quiz and recalling it mid-conversation are different skills. Zetto centres on reading, writing and live speech production so learners practise retrieving Japanese under real conversational prompts.',
          'The planned experience is intended for people learning Japanese who want to practise reading, writing and speaking. Get in touch via Contact if you would like to hear when early access opens.',
        ],
      },
    ],
  },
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
    slug: 'transport-inequality-engine',
    route: '/ventures/tie',
    name: 'Transport Inequality Engine',
    year: '2026',
    summary:
      'A public tool that scores every public transport stop in Victoria for access, frequency and connectivity. It uses the state’s General Transit Feed Specification (GTFS) timetable data and publishes its method so the results can be checked.',
    status: 'Live',
    evidence: ['Rust', 'TypeScript', 'Leaflet', 'General Transit Feed Specification (GTFS) open data'],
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
      'A 2023 university project in which a remote student team built and shipped an application.',
    status: 'Archived',
    evidence: ['Remote student team', 'University project'],
  },
];
