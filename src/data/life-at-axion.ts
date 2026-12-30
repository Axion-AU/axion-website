export type LightingTone = 'dark' | 'engineering' | 'assure' | 'light';

export interface StudioScene {
  id: string;
  src: string;
  fallbackSrc: string;
  srcsetWebp: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  lightingTone: LightingTone;
  assetOrigin: 'studio-derivative' | 'night-shift-scene';
}

export interface StudioCharacter {
  id: string;
  name: string;
  role: string;
  bio: string;
  portraitSrc: string;
  portraitFallbackSrc: string;
  portraitWidth: number;
  portraitHeight: number;
  portraitAlt: string;
  deskSrc: string;
  deskFallbackSrc: string;
  deskWidth: number;
  deskHeight: number;
  deskAlt: string;
  accentHex: string;
}

export interface UpcomingStudioCharacter {
  id: string;
  name: string;
  role: string;
  bio: string;
  status: 'awaiting-artwork';
}

export interface StudioLocation {
  id: string;
  title: string;
  description: string;
  src: string;
  fallbackSrc: string;
  srcsetWebp?: string;
  width: number;
  height: number;
  alt: string;
  group: 'space' | 'desk';
}

export interface StudioStudySheet {
  id: string;
  title: string;
  description: string;
  src: string;
  fallbackSrc: string;
  width: number;
  height: number;
  alt: string;
}

export interface StudioEpisode {
  id: string;
  slug: string;
  number: string;
  title: string;
  summary: string;
  status: 'published' | 'in-production';
  format?: 'episode' | 'trailer' | 'clip';
  quote?: string;
  duration: string;
  publishedDate: string;
  poster: string;
  videoWebm?: string;
  videoMp4?: string;
  captionsVtt?: string;
  transcript?: string;
  castIds: StudioCharacter['id'][];
  relatedLinks?: { label: string; href: string }[];
}

export const castLineup = {
  src: '/images/life-at-axion/cast/cast-lineup.webp',
  fallbackSrc: '/images/life-at-axion/cast/cast-lineup.jpg',
  srcsetWebp:
    '/images/life-at-axion/cast/cast-lineup-640w.webp 640w, /images/life-at-axion/cast/cast-lineup.webp 1024w',
  width: 1024,
  height: 287,
  alt: 'The Life at Axion cast lined up side by side: Ethan alongside Stallard, Builder, Editorial, Intel, Strategist and Ops.',
} as const;

export const studioScenes: Record<
  | 'heroNightShift'
  | 'engineeringEthan'
  | 'assureStallard'
  | 'studioFeature'
  | 'infrastructureHeader'
  | 'workshopHeader',
  StudioScene
> = {
  heroNightShift: {
    id: 'hero-night-shift',
    src: '/images/life-at-axion/scenes/hero-night-shift-1344w.webp',
    fallbackSrc: '/images/life-at-axion/scenes/hero-night-shift-1200w.jpg',
    srcsetWebp:
      '/images/life-at-axion/scenes/hero-night-shift-640w.webp 640w, /images/life-at-axion/scenes/hero-night-shift-960w.webp 960w, /images/life-at-axion/scenes/hero-night-shift-1344w.webp 1344w',
    width: 1344,
    height: 756,
    alt: 'Ethan and Stallard reviewing software together at the Axion desk under warm lamp light, with city windows behind them.',
    caption: 'Ethan and Stallard at the Axion desk.',
    lightingTone: 'dark',
    assetOrigin: 'night-shift-scene',
  },
  engineeringEthan: {
    id: 'engineering-ethan',
    src: '/images/life-at-axion/scenes/engineering-ethan-1248w.webp',
    fallbackSrc: '/images/life-at-axion/scenes/engineering-ethan-1200w.jpg',
    srcsetWebp:
      '/images/life-at-axion/scenes/engineering-ethan-640w.webp 640w, /images/life-at-axion/scenes/engineering-ethan-960w.webp 960w, /images/life-at-axion/scenes/engineering-ethan-1248w.webp 1248w',
    width: 1248,
    height: 832,
    alt: 'Ethan working calmly on a laptop at the timber studio desk, lit by screen glow and a warm globe lamp.',
    caption: 'Hands-on engineering delivery, scoped and shipped in the open.',
    lightingTone: 'engineering',
    assetOrigin: 'night-shift-scene',
  },
  assureStallard: {
    id: 'assure-stallard',
    src: '/images/life-at-axion/scenes/assure-stallard-1248w.webp',
    fallbackSrc: '/images/life-at-axion/scenes/assure-stallard-1200w.jpg',
    srcsetWebp:
      '/images/life-at-axion/scenes/assure-stallard-640w.webp 640w, /images/life-at-axion/scenes/assure-stallard-960w.webp 960w, /images/life-at-axion/scenes/assure-stallard-1248w.webp 1248w',
    width: 1248,
    height: 832,
    alt: 'Stallard holding a magnifying glass beside a dark smoked-glass inspection panel displaying status markers.',
    caption: 'Structured checks against evidence, code and source records.',
    lightingTone: 'assure',
    assetOrigin: 'night-shift-scene',
  },
  studioFeature: {
    id: 'studio-night-shift',
    src: '/images/life-at-axion/scenes/studio-night-shift-1344w.webp',
    fallbackSrc: '/images/life-at-axion/scenes/studio-night-shift-1200w.jpg',
    srcsetWebp:
      '/images/life-at-axion/scenes/studio-night-shift-640w.webp 640w, /images/life-at-axion/scenes/studio-night-shift-960w.webp 960w, /images/life-at-axion/scenes/studio-night-shift-1344w.webp 1344w',
    width: 1344,
    height: 756,
    alt: 'Ethan and Stallard in conversation across a studio desk with a cinema camera framed in the foreground.',
    caption: 'Life at Axion: one human, a team of robots and questionable working hours.',
    lightingTone: 'dark',
    assetOrigin: 'night-shift-scene',
  },
  infrastructureHeader: {
    id: 'infrastructure-header',
    src: '/images/life-at-axion/locations/infrastructure-1344w.webp',
    fallbackSrc: '/images/life-at-axion/locations/infrastructure-1200w.jpg',
    srcsetWebp:
      '/images/life-at-axion/locations/infrastructure-640w.webp 640w, /images/life-at-axion/locations/infrastructure-960w.webp 960w, /images/life-at-axion/locations/infrastructure-1344w.webp 1344w',
    width: 1344,
    height: 756,
    alt: 'Rows of dark server racks lit with subtle cyan and amber status lights.',
    lightingTone: 'engineering',
    assetOrigin: 'night-shift-scene',
  },
  workshopHeader: {
    id: 'workshop-header',
    src: '/images/life-at-axion/locations/workshop-1344w.webp',
    fallbackSrc: '/images/life-at-axion/locations/workshop-1200w.jpg',
    srcsetWebp:
      '/images/life-at-axion/locations/workshop-640w.webp 640w, /images/life-at-axion/locations/workshop-960w.webp 960w, /images/life-at-axion/locations/workshop-1344w.webp 1344w',
    width: 1344,
    height: 756,
    alt: 'The Workshop desk illuminated by a warm globe lamp against dark city windows.',
    lightingTone: 'dark',
    assetOrigin: 'night-shift-scene',
  },
};

export const studioCharacters: StudioCharacter[] = [
  {
    id: 'ethan',
    name: 'Ethan',
    role: 'The Founder',
    bio: "Has never encountered a perfectly reasonable project that couldn't become significantly more ambitious. Frequently asks why something isn't working. Occasionally asks why something is working.",
    portraitSrc: '/images/life-at-axion/cast/portrait-ethan.webp',
    portraitFallbackSrc: '/images/life-at-axion/cast/portrait-ethan.jpg',
    portraitWidth: 474,
    portraitHeight: 540,
    portraitAlt: 'Portrait of Ethan wearing a slate-blue pullover with a yellow pen in the chest pocket.',
    deskSrc: '/images/life-at-axion/locations/desk-ethan.webp',
    deskFallbackSrc: '/images/life-at-axion/locations/desk-ethan.jpg',
    deskWidth: 572,
    deskHeight: 316,
    deskAlt: 'Ethan at his desk with a monitor, notebooks and a warm lamp.',
    accentHex: '#627999',
  },
  {
    id: 'stallard',
    name: 'Stallard',
    role: 'The Chief of Staff',
    bio: "Extremely organised. Painfully literal. Has never met a problem that couldn't benefit from another acceptance criterion. Takes instructions very seriously, sometimes considerably more seriously than intended.",
    portraitSrc: '/images/life-at-axion/cast/portrait-stallard.webp',
    portraitFallbackSrc: '/images/life-at-axion/cast/portrait-stallard.jpg',
    portraitWidth: 474,
    portraitHeight: 540,
    portraitAlt: 'Portrait of Stallard, the warm ochre robot with white dot eyes and two vertical chest indicators.',
    deskSrc: '/images/life-at-axion/locations/desk-stallard.webp',
    deskFallbackSrc: '/images/life-at-axion/locations/desk-stallard.jpg',
    deskWidth: 572,
    deskHeight: 316,
    deskAlt: 'Stallard at a tidy desk stacked with printed review notes and a mug.',
    accentHex: '#e6b267',
  },
  {
    id: 'builder',
    name: 'Builder',
    role: 'The Engineer',
    bio: "It's already built. No, the tests haven't run yet. Yes, that is apparently a separate conversation.",
    portraitSrc: '/images/life-at-axion/cast/portrait-builder.webp',
    portraitFallbackSrc: '/images/life-at-axion/cast/portrait-builder.jpg',
    portraitWidth: 474,
    portraitHeight: 540,
    portraitAlt: 'Portrait of Builder, the violet robot wearing headphones with a smiling screen expression.',
    deskSrc: '/images/life-at-axion/locations/desk-builder.webp',
    deskFallbackSrc: '/images/life-at-axion/locations/desk-builder.jpg',
    deskWidth: 572,
    deskHeight: 316,
    deskAlt: 'Builder at a desk with small hardware tools, yellow blocks and a laptop screen.',
    accentHex: '#a57fd6',
  },
  {
    id: 'editorial',
    name: 'Editorial',
    role: 'The Wordsmith',
    bio: 'Fighting an increasingly personal war against corporate jargon. Has deleted more words than most people have written.',
    portraitSrc: '/images/life-at-axion/cast/portrait-editorial.webp',
    portraitFallbackSrc: '/images/life-at-axion/cast/portrait-editorial.jpg',
    portraitWidth: 474,
    portraitHeight: 540,
    portraitAlt: 'Portrait of Editorial, the dusty-rose robot with a pencil tucked beside its screen.',
    deskSrc: '/images/life-at-axion/locations/desk-editorial.webp',
    deskFallbackSrc: '/images/life-at-axion/locations/desk-editorial.jpg',
    deskWidth: 572,
    deskHeight: 316,
    deskAlt: 'Editorial seated behind stacked drafts, printed sheets and a pink mug.',
    accentHex: '#df7b9b',
  },
  {
    id: 'intel',
    name: 'Intel',
    role: 'The Investigator',
    bio: 'Ask for one piece of information and receive fourteen sources, a spreadsheet and an unrelated but deeply concerning discovery.',
    portraitSrc: '/images/life-at-axion/cast/portrait-intel.webp',
    portraitFallbackSrc: '/images/life-at-axion/cast/portrait-intel.jpg',
    portraitWidth: 474,
    portraitHeight: 540,
    portraitAlt: 'Portrait of Intel, the slate-cobalt robot wearing square glowing glasses.',
    deskSrc: '/images/life-at-axion/locations/desk-intel.webp',
    deskFallbackSrc: '/images/life-at-axion/locations/desk-intel.jpg',
    deskWidth: 572,
    deskHeight: 316,
    deskAlt: 'Intel at a desk surrounded by rising bar-chart models and notes.',
    accentHex: '#5e87ff',
  },
  {
    id: 'strategist',
    name: 'Strategist',
    role: 'The Planner',
    bio: 'Has a roadmap for the roadmap. Genuinely believes the next framework will simplify everything.',
    portraitSrc: '/images/life-at-axion/cast/portrait-strategist.webp',
    portraitFallbackSrc: '/images/life-at-axion/cast/portrait-strategist.jpg',
    portraitWidth: 474,
    portraitHeight: 540,
    portraitAlt: 'Portrait of Strategist, the sage-green robot with tiny ochre head tufts.',
    deskSrc: '/images/life-at-axion/locations/desk-strategist.webp',
    deskFallbackSrc: '/images/life-at-axion/locations/desk-strategist.jpg',
    deskWidth: 572,
    deskHeight: 316,
    deskAlt: 'Strategist seated with green chart stacks and planning notebooks.',
    accentHex: '#9fbf74',
  },
  {
    id: 'ops',
    name: 'Ops',
    role: 'The Operator',
    bio: 'Knows exactly why the server is making that noise. Would appreciate it if everyone stopped deploying things.',
    portraitSrc: '/images/life-at-axion/cast/portrait-ops.webp',
    portraitFallbackSrc: '/images/life-at-axion/cast/portrait-ops.jpg',
    portraitWidth: 474,
    portraitHeight: 540,
    portraitAlt: 'Portrait of Ops, the steel-blue robot wearing a headset and cap.',
    deskSrc: '/images/life-at-axion/locations/desk-ops.webp',
    deskFallbackSrc: '/images/life-at-axion/locations/desk-ops.jpg',
    deskWidth: 572,
    deskHeight: 316,
    deskAlt: 'Ops at a desk with diagnostic tools, checklist papers and a yellow mug.',
    accentHex: '#5c7f9e',
  },
];

// Emerging recurring characters stay unpublished until approved character
// artwork is ready. Do not render placeholders publicly.
export const upcomingStudioCharacters: UpcomingStudioCharacter[] = [
  {
    id: 'commercial',
    name: 'Commercial',
    role: 'The Optimist',
    bio: 'Every click is a potential customer. Every conversation is an opportunity. Every spreadsheet looks better with a revenue projection.',
    status: 'awaiting-artwork',
  },
];

export const studioLocations: StudioLocation[] = [
  {
    id: 'workshop',
    title: 'The Workshop',
    description: 'Where good ideas become software and simple requests become architectural discussions.',
    src: '/images/life-at-axion/locations/workshop.webp',
    fallbackSrc: '/images/life-at-axion/locations/workshop.jpg',
    width: 960,
    height: 600,
    alt: 'The Workshop desk lit by a warm globe lamp against dark city windows.',
    group: 'space',
  },
  {
    id: 'infrastructure',
    title: 'Infrastructure',
    description: "Ops' natural habitat. Everything is fine until someone says everything is fine.",
    src: '/images/life-at-axion/locations/infrastructure.webp',
    fallbackSrc: '/images/life-at-axion/locations/infrastructure.jpg',
    width: 960,
    height: 600,
    alt: 'Rows of dark server racks lit with subtle cyan and amber status lights.',
    group: 'space',
  },
  {
    id: 'boardroom',
    title: 'The Boardroom',
    description: 'Different perspectives. One decision. An astonishing number of follow-up actions.',
    src: '/images/life-at-axion/locations/boardroom.webp',
    fallbackSrc: '/images/life-at-axion/locations/boardroom.jpg',
    width: 572,
    height: 316,
    alt: 'Ethan and the robot cast gathered around a timber table in the boardroom.',
    group: 'space',
  },
];

export const studioStudySheets: StudioStudySheet[] = [
  {
    id: 'character-contact-sheet',
    title: 'Character Contact Sheet',
    description: 'Angles, proportions and expression sheets from the development of the Life at Axion cast.',
    src: '/images/life-at-axion/sheets/character-contact-sheet.webp',
    fallbackSrc: '/images/life-at-axion/sheets/character-contact-sheet.jpg',
    width: 1024,
    height: 683,
    alt: 'Life at Axion Character Contact Sheet showing front, three-quarter, profile, rear views and expressions for the core cast.',
  },
  {
    id: 'ethan-model-study',
    title: 'Ethan Model Study',
    description: 'Silhouette, wardrobe colour palette, expressions and speech mouth shapes for Ethan.',
    src: '/images/life-at-axion/sheets/ethan-model-study.webp',
    fallbackSrc: '/images/life-at-axion/sheets/ethan-model-study.jpg',
    width: 985,
    height: 1024,
    alt: 'Model study sheet showing Ethan in four turnaround angles alongside expression and mouth-shape studies.',
  },
];

// Published episodes, trailers and clips populate here once released.
export const studioEpisodes: StudioEpisode[] = [];

export function getPublishedEpisodes(): StudioEpisode[] {
  return studioEpisodes.filter((episode) => episode.status === 'published');
}
