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
    name: 'Nexus Mutual',
    tagline: 'Shared financial planning and saving for individuals and couples.',
    status: 'Financial services concept · On hold',
    statusTone: 'hold',
    topic: 'nexus',
    description:
      'A proposed way for individuals and couples to manage money together, build savings and work towards financial independence.',
    problem:
      'Managing money as a household often means piecing together individual bank accounts, spreadsheets and spending trackers. These tools can show where money went while giving people little help planning together or building reserves.',
    proposal:
      'Nexus Mutual would bring shared planning and saving into one experience while letting people decide which information and decisions they share.',
    economics:
      'We want Nexus to benefit when its customers build savings and become more financially secure. The aim is a commercially sustainable model in which healthier customer balances support the business, without selling user data, running ads, or profiting from household debt.',
    availability:
      'Nexus Mutual is a concept on hold. It has no authorisation to take deposits and offers no financial products.',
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
        axis: 'Current status',
        defaultMarket: 'Concept only, on hold.',
        proposedModel: 'No authorisation to take deposits and no financial products offered.',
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
          'Every Melbourne public transport stop (train, tram and bus alike) is scored 0 to 100 from the full PTV GTFS corpus. TIE is licensed to Fusion Party Australia and deployed publicly as Fusion Transport Score, while Axion retains the underlying IP and methodology.',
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
        ],
      },
      {
        heading: 'How the scoring engine works',
        body: [
          'Full-corpus GTFS processing: a Rust pipeline ingests the complete PTV GTFS feed without sampling a subset of routes.',
          'Suburb-level aggregation & dasymetric population modelling: scores are weighted by residential land use so well-served train corridors do not mask poorly served residential pockets.',
          'Route-level & orbital accessibility: measures individual route performance plus suburb-to-suburb orbital trips, not only CBD-radial commutes.',
          'Privacy architecture & reproducibility: address lookups run via OpenStreetMap Nominatim without storing addresses, and every score uses a timestamped GTFS snapshot.',
        ],
      },
    ],
  },
  {
    slug: 'zetto',
    routeSlug: 'zetto',
    name: 'Zetto',
    label: 'Development project · Not shipped',
    year: '2024 to 2025',
    status: 'Prototype, not shipped',
    summary: 'A Japanese language training project centred on speaking practice.',
    seoDescription: 'A Japanese language training project from Axion Ventures.',
    evidence: ['Real-time voice interfaces', 'TypeScript', 'Speech interfaces'],
    sections: [
      {
        heading: 'Practise producing Japanese',
        body: [
          'Recognising a word in a quiz and recalling it in a conversation are different skills. Zetto explores how spoken exercises can help learners build the second skill. The proposed approach adapts difficulty as learners gain confidence and introduces written characters through their components.',
          'It reached a working voice prototype and was not shipped as a commercial product.',
        ],
      },
    ],
  },
  {
    slug: 'magnetlab',
    routeSlug: 'magnetlab',
    name: 'MagnetLab',
    label: 'Previous venture · Archived',
    year: '2024',
    status: 'Archived',
    summary:
      'An early-stage software venture that taught the studio why commercial alignment comes before partners.',
    seoDescription: 'A past software venture from Axion Ventures.',
    evidence: ['SaaS', 'Automation', 'Partner alignment'],
    sections: [
      {
        heading: 'What it was',
        body: [
          'MagnetLab began with two goals: building a sustainable software business and giving early-career contributors real production experience.',
        ],
      },
      {
        heading: 'What went wrong',
        body: [
          'The venture stalled after co-founders split between building proprietary software and running a digital agency.',
          'That experience set an operating rule at Axion: settle the vision and commercial model before bringing on partners.',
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
    summary: 'A student project that became a practical study in motivation, incentives and remote collaboration.',
    seoDescription: 'A past student project and case study in remote collaboration.',
    evidence: ['Remote team', 'Incentive design', 'University project'],
    sections: [
      {
        heading: 'What happened',
        body: [
          'A fully remote university team built the application while juggling coursework and part-time jobs, with no formal manager. The software shipped, but momentum fractured midway through.',
        ],
      },
      {
        heading: 'What it taught',
        body: [
          'In volunteer or remote teams, clear structure, shared ownership and aligned incentives matter as much as technical skill. That lesson directly informs how Axion structures accountability and compensation today.',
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
      'A tool built in 48 hours to check party membership records against electoral rolls, replacing a manual spreadsheet process. It is not maintained.',
    status: 'Delivered',
    evidence: ['Python', 'FastAPI', 'Selenium', 'React'],
  },
  {
    slug: 'zetto',
    route: '/ventures/zetto',
    name: 'Zetto',
    year: '2024 to 2025',
    summary:
      'A prototype for voice-based Japanese practice. It reached a working prototype and was not shipped.',
    status: 'Prototype, not shipped',
    evidence: ['Real-time voice interfaces', 'TypeScript', 'Speech interfaces'],
  },
  {
    slug: 'magnetlab',
    route: '/ventures/magnetlab',
    name: 'MagnetLab',
    year: '2024',
    summary:
      'An early software venture where co-founder misalignment taught the studio why commercial structure must come first.',
    status: 'Archived',
    evidence: ['SaaS', 'Automation', 'Lessons learned'],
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
