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
  id: 'ethan' | 'stallard' | 'builder' | 'editorial' | 'intel' | 'strategist' | 'ops';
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
  duration: string;
  publishedDate: string;
  poster: string;
  videoWebm?: string;
  videoMp4?: string;
  captionsVtt?: string;
  transcript?: string;
  castIds: StudioCharacter['id'][];
}

export const castLineup = {
  src: '/images/life-at-axion/cast/cast-lineup.webp',
  fallbackSrc: '/images/life-at-axion/cast/cast-lineup.jpg',
  srcsetWebp:
    '/images/life-at-axion/cast/cast-lineup-640w.webp 640w, /images/life-at-axion/cast/cast-lineup.webp 1024w',
  width: 1024,
  height: 287,
  alt: 'The seven members of the Life at Axion studio cast lined up side by side: Ethan, Stallard, Builder, Editorial, Intel, Strategist and Ops.',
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
    alt: 'Ethan and Stallard reviewing software together at the Axion desk under warm lamp light, with midnight city windows behind them.',
    caption: 'After hours in the Axion studio.',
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
    alt: 'Ethan working calmly on a laptop at the walnut studio desk, lit by cool screen light and a warm globe lamp.',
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
    alt: 'Stallard holding a magnifying glass beside a dark smoked-glass inspection panel displaying status indicator markers.',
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
    alt: 'Ethan and Stallard in discussion at the dark Axion studio desk, framed by a cinema camera silhouette in the foreground.',
    caption: 'Life at Axion: behind-the-scenes stories from our Melbourne studio.',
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
    alt: 'Rows of dark server racks lit with subtle cyan and amber status lights in the after-hours studio.',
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
    alt: 'The Axion Workshop desk illuminated by warm globe lamps against dark night windows.',
    lightingTone: 'dark',
    assetOrigin: 'night-shift-scene',
  },
};

export const studioCharacters: StudioCharacter[] = [
  {
    id: 'ethan',
    name: 'Ethan',
    role: 'Founder',
    bio: 'Ambitious, pragmatic and allergic to careless software. Sets the engineering standard, asks hard questions and restarts when something does not hold up.',
    portraitSrc: '/images/life-at-axion/cast/portrait-ethan.webp',
    portraitFallbackSrc: '/images/life-at-axion/cast/portrait-ethan.jpg',
    portraitWidth: 474,
    portraitHeight: 540,
    portraitAlt: 'Night Shift portrait of Ethan wearing a slate-blue pullover with a yellow pen in the chest pocket.',
    deskSrc: '/images/life-at-axion/locations/desk-ethan.webp',
    deskFallbackSrc: '/images/life-at-axion/locations/desk-ethan.jpg',
    deskWidth: 572,
    deskHeight: 316,
    deskAlt: 'Ethan at his studio workstation with monitor, notebooks and warm desk lamp.',
    accentHex: '#627999',
  },
  {
    id: 'stallard',
    name: 'Stallard',
    role: 'Chief of Staff',
    bio: 'Methodical, literal and quietly confident. Keeps reviews structured, checks claims line by line and flags approvals that lack evidence.',
    portraitSrc: '/images/life-at-axion/cast/portrait-stallard.webp',
    portraitFallbackSrc: '/images/life-at-axion/cast/portrait-stallard.jpg',
    portraitWidth: 474,
    portraitHeight: 540,
    portraitAlt: 'Night Shift portrait of Stallard, the warm ochre robot with white dot eyes and two vertical chest indicators.',
    deskSrc: '/images/life-at-axion/locations/desk-stallard.webp',
    deskFallbackSrc: '/images/life-at-axion/locations/desk-stallard.jpg',
    deskWidth: 572,
    deskHeight: 316,
    deskAlt: 'Stallard at a tidy studio desk stacked with printed review notes and a mug.',
    accentHex: '#e6b267',
  },
  {
    id: 'builder',
    name: 'Builder',
    role: 'Product Engineer',
    bio: 'Fast, enthusiastic and focused on getting working software into the world. Ships early drafts quickly before hardening pushes them across the line.',
    portraitSrc: '/images/life-at-axion/cast/portrait-builder.webp',
    portraitFallbackSrc: '/images/life-at-axion/cast/portrait-builder.jpg',
    portraitWidth: 474,
    portraitHeight: 540,
    portraitAlt: 'Night Shift portrait of Builder, the violet robot wearing studio headphones with a smiling screen expression.',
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
    role: 'Content and Comms',
    bio: 'Cuts vague claims and insists on clear, honest Australian English. Turns dense engineering findings into sentences a buyer can read in seconds.',
    portraitSrc: '/images/life-at-axion/cast/portrait-editorial.webp',
    portraitFallbackSrc: '/images/life-at-axion/cast/portrait-editorial.jpg',
    portraitWidth: 474,
    portraitHeight: 540,
    portraitAlt: 'Night Shift portrait of Editorial, the dusty-rose robot with a pencil tucked beside its screen.',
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
    role: 'Research and Insights',
    bio: 'Thorough researcher who collects datasets, verifies primary sources and connects technical patterns across repositories and public records.',
    portraitSrc: '/images/life-at-axion/cast/portrait-intel.webp',
    portraitFallbackSrc: '/images/life-at-axion/cast/portrait-intel.jpg',
    portraitWidth: 474,
    portraitHeight: 540,
    portraitAlt: 'Night Shift portrait of Intel, the slate-cobalt robot wearing square glowing glasses.',
    deskSrc: '/images/life-at-axion/locations/desk-intel.webp',
    deskFallbackSrc: '/images/life-at-axion/locations/desk-intel.jpg',
    deskWidth: 572,
    deskHeight: 316,
    deskAlt: 'Intel at a studio desk surrounded by rising bar-chart models and notes.',
    accentHex: '#5e87ff',
  },
  {
    id: 'strategist',
    name: 'Strategist',
    role: 'Planning and Growth',
    bio: 'Big-picture thinker who breaks messy product goals into testable priorities, sequenced roadmaps and practical commercial decisions.',
    portraitSrc: '/images/life-at-axion/cast/portrait-strategist.webp',
    portraitFallbackSrc: '/images/life-at-axion/cast/portrait-strategist.jpg',
    portraitWidth: 474,
    portraitHeight: 540,
    portraitAlt: 'Night Shift portrait of Strategist, the sage-green robot with tiny ochre head tufts.',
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
    role: 'Operations and Reliability',
    bio: 'Calm operator who keeps builds predictable, pipelines healthy and handovers complete. Notices silent failures before customers do.',
    portraitSrc: '/images/life-at-axion/cast/portrait-ops.webp',
    portraitFallbackSrc: '/images/life-at-axion/cast/portrait-ops.jpg',
    portraitWidth: 474,
    portraitHeight: 540,
    portraitAlt: 'Night Shift portrait of Ops, the steel-blue robot wearing a headset and cap.',
    deskSrc: '/images/life-at-axion/locations/desk-ops.webp',
    deskFallbackSrc: '/images/life-at-axion/locations/desk-ops.jpg',
    deskWidth: 572,
    deskHeight: 316,
    deskAlt: 'Ops at a desk with diagnostic tools, checklist papers and a yellow mug.',
    accentHex: '#5c7f9e',
  },
];

export const studioLocations: StudioLocation[] = [
  {
    id: 'workshop',
    title: 'Workshop',
    description: 'The main desk where product scope, code reviews and studio prototypes take shape after hours.',
    src: '/images/life-at-axion/locations/workshop.webp',
    fallbackSrc: '/images/life-at-axion/locations/workshop.jpg',
    width: 960,
    height: 600,
    alt: 'The Axion Workshop desk illuminated by warm globe lamps against dark night windows.',
    group: 'space',
  },
  {
    id: 'infrastructure',
    title: 'Infrastructure',
    description: 'Server racks and reliability checks representing deployment discipline, monitoring and continuous integration.',
    src: '/images/life-at-axion/locations/infrastructure.webp',
    fallbackSrc: '/images/life-at-axion/locations/infrastructure.jpg',
    width: 960,
    height: 600,
    alt: 'Rows of dark server racks lit with subtle cyan and amber status lights in the after-hours studio.',
    group: 'space',
  },
  {
    id: 'boardroom',
    title: 'Boardroom',
    description: 'Where trade-offs are argued out around the table before engineering work or public writing proceeds.',
    src: '/images/life-at-axion/locations/boardroom.webp',
    fallbackSrc: '/images/life-at-axion/locations/boardroom.jpg',
    width: 572,
    height: 316,
    alt: 'Ethan and the six robot cast members gathered around a timber table in the evening boardroom.',
    group: 'space',
  },
];

export const studioStudySheets: StudioStudySheet[] = [
  {
    id: 'character-contact-sheet',
    title: 'Character Contact Sheet',
    description: 'Canonical turnarounds, proportions and expression sets for all seven members of the Life at Axion cast.',
    src: '/images/life-at-axion/sheets/character-contact-sheet.webp',
    fallbackSrc: '/images/life-at-axion/sheets/character-contact-sheet.jpg',
    width: 1024,
    height: 683,
    alt: 'Life at Axion Character Contact Sheet showing front, three-quarter, profile, rear views and expressions for all seven characters.',
  },
  {
    id: 'ethan-model-study',
    title: 'Ethan Model Study',
    description: 'Reference study covering Ethan’s silhouette, wardrobe colour palette, expressions and speech mouth shapes.',
    src: '/images/life-at-axion/sheets/ethan-model-study.webp',
    fallbackSrc: '/images/life-at-axion/sheets/ethan-model-study.jpg',
    width: 985,
    height: 1024,
    alt: 'Model study sheet showing Ethan in four turnaround angles alongside expression and mouth-shape studies.',
  },
];

// Published episodes populate automatically once final approved video, captions
// and transcripts are ready. Unfinished drafts and temporary voice tracks are
// never listed here.
export const studioEpisodes: StudioEpisode[] = [];

export function getPublishedEpisodes(): StudioEpisode[] {
  return studioEpisodes.filter((episode) => episode.status === 'published');
}
