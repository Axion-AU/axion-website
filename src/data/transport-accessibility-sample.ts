export interface RailSampleRow {
  id: string;
  name: string;
  network: 'V/Line regional' | 'Metro electrified';
  corridor: 'Melton LGA' | 'Western comparison';
  peakHeadwayMin: number;
  offpeakHeadwayMin: number;
  satHeadwayMin: number;
  weekdaySpanHrs: number;
  activeDays: number;
  score: number;
  fy2425Entries: number | null;
}

export interface BusSampleRow {
  route: string;
  description: string;
  stops: number;
  medianPeakHeadwayMin: number;
  medianOffpeakHeadwayMin: number;
  medianSatHeadwayMin: number;
  medianSpanHrs: number;
  activeDays: number;
  medianScore: number;
}

export const transportSampleMeta = {
  owner: 'Axion Ventures',
  gtfsSource: 'Public Transport Victoria GTFS (data.ptv.vic.gov.au/downloads/gtfs.zip)',
  gtfsModified: '2026-12-10',
  representativeWeek: '14–20 December 2026 (Wed 16 Dec weekday, Sat 19 Dec weekend)',
  patronageSource: 'PTV Annual Metropolitan Train Station Entries FY 2024-25',
  methodology:
    'Per-direction scheduled minutes between services (headway) scored on a 0–100 curve (60% weekday peak 07:00–09:00 and 16:00–18:00, 25% weekday off-peak 09:00–16:00 and 18:00–22:00, 15% Saturday 07:00–22:00), weighted 60% alongside weekday service span and seven-day service consistency (40%). Station entry counts are shown for context and do not affect the score.',
} as const;

export const railSampleRows: readonly RailSampleRow[] = [
  {
    id: 'vic:rail:MEL',
    name: 'Melton',
    network: 'V/Line regional',
    corridor: 'Melton LGA',
    peakHeadwayMin: 24.3,
    offpeakHeadwayMin: 26.2,
    satHeadwayMin: 40.6,
    weekdaySpanHrs: 19.3,
    activeDays: 7,
    score: 79.2,
    fy2425Entries: null,
  },
  {
    id: 'vic:rail:TLN',
    name: 'Cobblebank',
    network: 'V/Line regional',
    corridor: 'Melton LGA',
    peakHeadwayMin: 27.1,
    offpeakHeadwayMin: 27.4,
    satHeadwayMin: 40.6,
    weekdaySpanHrs: 19.2,
    activeDays: 7,
    score: 79.2,
    fy2425Entries: null,
  },
  {
    id: 'vic:rail:RBK',
    name: 'Rockbank',
    network: 'V/Line regional',
    corridor: 'Melton LGA',
    peakHeadwayMin: 26.6,
    offpeakHeadwayMin: 27.8,
    satHeadwayMin: 40.6,
    weekdaySpanHrs: 19.2,
    activeDays: 7,
    score: 79.2,
    fy2425Entries: null,
  },
  {
    id: 'vic:rail:RVH',
    name: 'Caroline Springs',
    network: 'V/Line regional',
    corridor: 'Melton LGA',
    peakHeadwayMin: 24.7,
    offpeakHeadwayMin: 27.7,
    satHeadwayMin: 40.5,
    weekdaySpanHrs: 19.3,
    activeDays: 7,
    score: 79.2,
    fy2425Entries: null,
  },
  {
    id: 'vic:rail:DRT',
    name: 'Diggers Rest',
    network: 'Metro electrified',
    corridor: 'Melton LGA',
    peakHeadwayMin: 11.1,
    offpeakHeadwayMin: 17.6,
    satHeadwayMin: 19.9,
    weekdaySpanHrs: 20.8,
    activeDays: 7,
    score: 94.2,
    fy2425Entries: 165600,
  },
  {
    id: 'vic:rail:SUY',
    name: 'Sunbury',
    network: 'Metro electrified',
    corridor: 'Western comparison',
    peakHeadwayMin: 11.4,
    offpeakHeadwayMin: 17.6,
    satHeadwayMin: 19.9,
    weekdaySpanHrs: 21.0,
    activeDays: 7,
    score: 94.2,
    fy2425Entries: 691050,
  },
  {
    id: 'vic:rail:WGS',
    name: 'Watergardens',
    network: 'Metro electrified',
    corridor: 'Western comparison',
    peakHeadwayMin: 6.3,
    offpeakHeadwayMin: 9.5,
    satHeadwayMin: 12.1,
    weekdaySpanHrs: 20.6,
    activeDays: 7,
    score: 96.8,
    fy2425Entries: 1295450,
  },
  {
    id: 'vic:rail:SUN',
    name: 'Sunshine',
    network: 'Metro electrified',
    corridor: 'Western comparison',
    peakHeadwayMin: 5.9,
    offpeakHeadwayMin: 9.6,
    satHeadwayMin: 12.1,
    weekdaySpanHrs: 20.1,
    activeDays: 7,
    score: 96.8,
    fy2425Entries: 1577600,
  },
  {
    id: 'vic:rail:FSY',
    name: 'Footscray',
    network: 'Metro electrified',
    corridor: 'Western comparison',
    peakHeadwayMin: 2.8,
    offpeakHeadwayMin: 4.2,
    satHeadwayMin: 5.5,
    weekdaySpanHrs: 19.9,
    activeDays: 7,
    score: 94.4,
    fy2425Entries: 4383950,
  },
] as const;

export const meltonBusSampleRows: readonly BusSampleRow[] = [
  {
    route: '453',
    description: 'Melton – Melton Station via Brookfield',
    stops: 57,
    medianPeakHeadwayMin: 67.0,
    medianOffpeakHeadwayMin: 63.6,
    medianSatHeadwayMin: 38.8,
    medianSpanHrs: 15.7,
    activeDays: 7,
    medianScore: 50.0,
  },
  {
    route: '455',
    description: 'Micasa Rise / Roslyn Park – Melton Station',
    stops: 55,
    medianPeakHeadwayMin: 68.5,
    medianOffpeakHeadwayMin: 62.8,
    medianSatHeadwayMin: 38.7,
    medianSpanHrs: 15.5,
    activeDays: 7,
    medianScore: 50.0,
  },
  {
    route: '454',
    description: 'Melton Station – Cobblebank Station via Melton South',
    stops: 24,
    medianPeakHeadwayMin: 41.5,
    medianOffpeakHeadwayMin: 39.4,
    medianSatHeadwayMin: 39.7,
    medianSpanHrs: 15.2,
    activeDays: 7,
    medianScore: 60.6,
  },
  {
    route: '456',
    description: 'Sunshine Station – Melton via Caroline Springs',
    stops: 92,
    medianPeakHeadwayMin: 34.1,
    medianOffpeakHeadwayMin: 39.0,
    medianSatHeadwayMin: 41.8,
    medianSpanHrs: 15.8,
    activeDays: 7,
    medianScore: 66.0,
  },
  {
    route: '457',
    description: 'Melton Station – Melton via Woodgrove SC & Melton West',
    stops: 55,
    medianPeakHeadwayMin: 31.7,
    medianOffpeakHeadwayMin: 37.4,
    medianSatHeadwayMin: 38.7,
    medianSpanHrs: 15.3,
    activeDays: 7,
    medianScore: 67.8,
  },
  {
    route: '458',
    description: 'Melton Station – Kurunjang via Woodgrove SC',
    stops: 60,
    medianPeakHeadwayMin: 29.7,
    medianOffpeakHeadwayMin: 37.4,
    medianSatHeadwayMin: 38.9,
    medianSpanHrs: 15.3,
    activeDays: 7,
    medianScore: 73.2,
  },
  {
    route: '459',
    description: 'Arnolds Creek – Melton Station via Westlake',
    stops: 45,
    medianPeakHeadwayMin: 28.7,
    medianOffpeakHeadwayMin: 37.5,
    medianSatHeadwayMin: 38.6,
    medianSpanHrs: 15.2,
    activeDays: 7,
    medianScore: 73.2,
  },
  {
    route: '462',
    description: 'Watergardens Station – Caroline Springs Station via CS Square',
    stops: 68,
    medianPeakHeadwayMin: 19.3,
    medianOffpeakHeadwayMin: 32.4,
    medianSatHeadwayMin: 58.4,
    medianSpanHrs: 16.4,
    activeDays: 7,
    medianScore: 79.6,
  },
  {
    route: '463',
    description: 'Watergardens Station – Caroline Springs',
    stops: 68,
    medianPeakHeadwayMin: 21.6,
    medianOffpeakHeadwayMin: 23.9,
    medianSatHeadwayMin: 21.8,
    medianSpanHrs: 17.4,
    activeDays: 7,
    medianScore: 79.6,
  },
  {
    route: '460',
    description: 'Watergardens Station – Caroline Springs Station via Town Centre',
    stops: 55,
    medianPeakHeadwayMin: 19.0,
    medianOffpeakHeadwayMin: 22.4,
    medianSatHeadwayMin: 34.2,
    medianSpanHrs: 15.7,
    activeDays: 7,
    medianScore: 80.8,
  },
  {
    route: '464',
    description: 'Watergardens Station – Rockbank Station via Taylors Rd (from Oct 2026)',
    stops: 73,
    medianPeakHeadwayMin: 18.5,
    medianOffpeakHeadwayMin: 24.0,
    medianSatHeadwayMin: 21.6,
    medianSpanHrs: 17.6,
    activeDays: 7,
    medianScore: 85.0,
  },
] as const;

export function formatEntries(entries: number | null): string {
  if (entries === null) return 'Not in metro file (V/Line)';
  return entries.toLocaleString('en-AU');
}
