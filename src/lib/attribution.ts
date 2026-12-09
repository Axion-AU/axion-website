import type { AcquisitionChannel, IntakeAttribution } from './intake/schema.ts';

const STORAGE_KEY = 'axion.attribution.v1';
const OPT_OUT_KEY = 'axion.analytics.exclude';

const SEARCH_ENGINES = [
  'google.',
  'bing.com',
  'duckduckgo.com',
  'search.yahoo.',
  'ecosia.org',
  'search.brave.com',
  'kagi.com',
  'perplexity.ai',
  'chatgpt.com',
  'chat.openai.com',
  'claude.ai',
  'gemini.google.com',
];

export function isAnalyticsOptedOut(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return true;
  try {
    if (window.localStorage.getItem(OPT_OUT_KEY) === '1') return true;
  } catch {
    // ignore storage restriction
  }
  const nav = navigator as Navigator & { msDoNotTrack?: string; globalPrivacyControl?: boolean };
  if (nav.doNotTrack === '1' || (window as Window & { doNotTrack?: string }).doNotTrack === '1' || nav.msDoNotTrack === '1') {
    return true;
  }
  if (nav.globalPrivacyControl === true || nav.webdriver === true) return true;
  return false;
}

export function classifyAcquisition(params: {
  referrer?: string;
  search?: string;
  pathname?: string;
  hostname?: string;
}): IntakeAttribution {
  let channel: AcquisitionChannel = 'unknown';
  let source: string | undefined;
  let medium: string | undefined;
  let campaign: string | undefined;
  let referrerHost: string | undefined;

  try {
    const sp = new URLSearchParams(params.search ?? '');
    source = sp.get('utm_source')?.trim().slice(0, 80) || undefined;
    medium = sp.get('utm_medium')?.trim().slice(0, 80) || undefined;
    campaign = sp.get('utm_campaign')?.trim().slice(0, 120) || undefined;
    if (source || medium || campaign) {
      channel = medium === 'organic' ? 'organic' : 'campaign';
    }
  } catch {
    // ignore query parse errors
  }

  if (params.referrer) {
    try {
      const refUrl = new URL(params.referrer);
      const host = refUrl.hostname.toLowerCase();
      if (host && host !== (params.hostname ?? '').toLowerCase()) {
        referrerHost = host.slice(0, 120);
        if (channel === 'unknown') {
          const isSearch = SEARCH_ENGINES.some((domain) => host.includes(domain));
          channel = isSearch ? 'organic' : 'referral';
        }
      }
    } catch {
      // ignore invalid referrer
    }
  }

  if (channel === 'unknown' && params.referrer === '') {
    channel = 'direct';
  }

  return {
    channel,
    source,
    medium,
    campaign,
    landingPath: params.pathname?.slice(0, 160) || undefined,
    referrerHost,
  };
}

export function captureSessionAttribution(): IntakeAttribution {
  if (typeof window === 'undefined') {
    return { channel: 'unknown' };
  }
  if (isAnalyticsOptedOut()) {
    return { channel: 'unknown' };
  }
  try {
    const existing = window.sessionStorage.getItem(STORAGE_KEY);
    if (existing) {
      return JSON.parse(existing) as IntakeAttribution;
    }
    const fresh = classifyAcquisition({
      referrer: document.referrer,
      search: window.location.search,
      pathname: window.location.pathname,
      hostname: window.location.hostname,
    });
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  } catch {
    return { channel: 'unknown' };
  }
}

export function trackSafeEvent(
  name: string,
  props: Record<string, string | number | boolean> = {},
  options: { testMode?: boolean } = {},
): void {
  if (typeof window === 'undefined' || options.testMode || isAnalyticsOptedOut()) return;
  try {
    const umami = (window as Window & { umami?: { track: (n: string, d?: Record<string, unknown>) => void } }).umami;
    if (umami && typeof umami.track === 'function') {
      umami.track(name, props);
    }
  } catch {
    // ignore tracker errors
  }
}
