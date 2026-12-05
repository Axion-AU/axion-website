type AnalyticsProps = Record<string, string | number | boolean | undefined>;

type AxionAnalytics = {
  enabled: boolean;
  excludedReason: string | null;
  utm: Record<string, string>;
  track: (name: string, props?: AnalyticsProps) => void;
};

function surface(): AxionAnalytics | null {
  if (typeof window === 'undefined') return null;
  const candidate = (window as unknown as { axionAnalytics?: AxionAnalytics })
    .axionAnalytics;
  return candidate && typeof candidate.track === 'function' ? candidate : null;
}

/** Fire a named conversion event. Does nothing when analytics is excluded. */
export function track(name: string, props?: AnalyticsProps): void {
  const analytics = surface();
  if (!analytics || !analytics.enabled) return;
  analytics.track(name, props);
}

/** Merge the visitor's UTM parameters into an event payload. */
export function trackWithUtm(name: string, props?: AnalyticsProps): void {
  const analytics = surface();
  if (!analytics || !analytics.enabled) return;
  analytics.track(name, Object.assign({}, analytics.utm, props || {}));
}

export function analyticsUtm(): Record<string, string> {
  const analytics = surface();
  return analytics ? analytics.utm : {};
}
