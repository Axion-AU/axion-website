'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const WEBSITE_ID = 'e1d3f000-8b8d-4e08-905c-d090b2d3729b';
const HOST_URL = 'https://analytics.axionventures.com.au';
const ALLOWED_HOSTS = ['axionventures.com.au', 'www.axionventures.com.au'];
const OPT_OUT_KEY = 'axion.analytics.exclude';
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

type Props = Record<string, string | number | boolean | undefined>;

function readUtm(): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    const params = new URLSearchParams(window.location.search);
    for (const key of UTM_KEYS) {
      const value = params.get(key);
      if (value) out[key] = value.slice(0, 120);
    }
  } catch {
    // A malformed query string is not worth failing a page over.
  }
  return out;
}

function exclusionReason(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('analytics') === 'off') {
      try { localStorage.setItem(OPT_OUT_KEY, '1'); } catch {}
      return 'opted-out-query';
    }
    if (params.get('analytics') === 'on') {
      try { localStorage.removeItem(OPT_OUT_KEY); } catch {}
    }
    if (localStorage.getItem(OPT_OUT_KEY) === '1') return 'opted-out';
  } catch {}

  const nav = navigator as Navigator & {
    msDoNotTrack?: string;
    globalPrivacyControl?: boolean;
    webdriver?: boolean;
  };
  if (
    nav.doNotTrack === '1' ||
    (window as unknown as { doNotTrack?: string }).doNotTrack === '1' ||
    nav.msDoNotTrack === '1'
  ) {
    return 'do-not-track';
  }
  if (nav.globalPrivacyControl === true) return 'global-privacy-control';
  if (nav.webdriver === true) return 'automation-webdriver';

  const ua = `${navigator.userAgent} ${navigator.appVersion}`;
  if (
    /HeadlessChrome|Electron|PhantomJS|SlimerJS|Puppeteer|Playwright|Chrome-Lighthouse|bingbot|Googlebot|crawler|spider|curl\/|wget\/|python-requests|axios\/|uptime|pingdom|statuscake|site24x7|datadog/i.test(
      ua
    )
  ) {
    return 'automation-user-agent';
  }
  if (ALLOWED_HOSTS.indexOf(window.location.hostname) === -1) {
    return 'host-not-allowed';
  }
  return null;
}

function parseProps(element: Element): Props {
  const raw = element.getAttribute('data-analytics-props');
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function Analytics() {
  const pathname = usePathname();
  const mounted = useRef(false);
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (mounted.current) return;
    mounted.current = true;

    const reason = exclusionReason();
    const utm = readUtm();
    const enabled = reason === null;
    const pending: Array<{ name: string; props?: Props }> = [];
    const send = (name: string, props?: Props) => {
      try {
        const umami = (window as unknown as {
          umami?: { track?: (name: string, props?: Props) => void };
        }).umami;
        if (umami && typeof umami.track === 'function') {
          umami.track(name, props);
        } else {
          pending.push({ name, props });
        }
      } catch {}
    };
    const flush = () => {
      while (pending.length > 0) {
        const item = pending.shift();
        try {
          const umami = (window as unknown as {
            umami?: { track?: (name: string, props?: Props) => void };
          }).umami;
          if (item && umami && typeof umami.track === 'function') umami.track(item.name, item.props);
        } catch {}
      }
    };

    const track = (name: string, props?: Props) => {
      if (!enabled) return;
      send(name, Object.assign({}, utm, props || {}));
    };

    (window as unknown as { axionAnalytics?: unknown }).axionAnalytics = {
      enabled,
      excludedReason: reason,
      utm,
      track,
    };

    if (!enabled) return;

    const script = document.createElement('script');
    script.async = true;
    script.src = `${HOST_URL}/script.js`;
    script.setAttribute('data-website-id', WEBSITE_ID);
    script.setAttribute('data-host-url', HOST_URL);
    script.setAttribute('data-domains', ALLOWED_HOSTS.join(','));
    script.setAttribute('data-do-not-track', 'true');
    script.onload = () => {
      flush();
      if (Object.keys(utm).length > 0) {
        try {
          const umami = (window as unknown as {
            umami?: { identify?: (data: Record<string, string>) => void };
          }).umami;
          umami?.identify?.(utm);
        } catch {}
      }
    };
    (document.head || document.documentElement).appendChild(script);

    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!target || !target.closest) return;

      const tagged = target.closest('[data-analytics-event]');
      if (tagged) {
        const name = tagged.getAttribute('data-analytics-event');
        if (name) track(name, parseProps(tagged));
      }

      const link = target.closest('a[href]') as HTMLAnchorElement | null;
      if (!link) return;

      if (link.href.startsWith('mailto:')) {
        const address = link.href.slice('mailto:'.length).split('?')[0];
        track('outbound_click', {
          link_type: 'email',
          destination: address,
          context: window.location.pathname,
        });
        return;
      }

      if (link.href.startsWith('http')) {
        try {
          const host = new URL(link.href).hostname;
          if (ALLOWED_HOSTS.indexOf(host) === -1) {
            track('outbound_click', {
              link_type: 'external',
              destination: host,
              context: tagged ? parseProps(tagged).context : window.location.pathname,
            });
          }
        } catch {}
      }
    };

    document.addEventListener('click', onClick, true);
    (window as unknown as { __axionAnalyticsCleanup?: () => void }).__axionAnalyticsCleanup =
      () => document.removeEventListener('click', onClick, true);
  }, []);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    const first = lastPath.current === null;
    lastPath.current = pathname;

    const analytics = (window as unknown as {
      axionAnalytics?: {
        enabled: boolean;
        utm: Record<string, string>;
        track: (name: string, props?: Props) => void;
      };
    }).axionAnalytics;
    if (!analytics || !analytics.enabled) return;

    const data = Object.assign({}, analytics.utm, { page: pathname });
    if (!first) analytics.track('page_view', data);

    if (pathname.startsWith('/assess')) {
      analytics.track('assess_view', data);
    } else if (pathname.startsWith('/contact')) {
      analytics.track('contact_view', data);
    } else if (pathname.startsWith('/ventures/')) {
      const slug = pathname.split('/').filter(Boolean).pop() || 'unknown';
      analytics.track('venture_view', { ...data, venture: slug });
    }
  }, [pathname]);

  return null;
}
