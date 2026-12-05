import type { Metadata } from 'next';

const monoStyle = { fontFamily: '"DM Mono", monospace' };
const serifStyle = { fontFamily: '"Instrument Serif", Georgia, serif' };
const sansStyle = { fontFamily: '"DM Sans", system-ui, sans-serif', fontWeight: 300 };

export const metadata: Metadata = {
  title: 'Privacy',
  description:
    'What axionventures.com.au measures, what it does not measure, how long records are kept, and how to turn measurement off.',
  alternates: { canonical: '/privacy' },
};

const sections = [
  {
    label: 'What we measure',
    body: [
      'This site uses Umami, analytics software we run ourselves on our own server in Australia. There is no analytics provider in the middle: no Google Analytics, no advertising pixel, no third-party tag of any kind.',
      'For each page view the record holds: the page path and query string, the page title, the referring domain, your browser, operating system, device type, screen size, language, and an approximate country worked out from your IP address. That is the whole list.',
    ],
  },
  {
    label: 'What we do not collect',
    body: [
      'No name, email address or account identity from this site. No raw IP address is stored: it is used for a moment to derive the country, then discarded. No precise location, no cross-site identifier, no cookie of any kind is set for analytics, no session recording, no keystroke capture, no heatmaps.',
      'Nothing here is used to build a profile of you across other websites, and nothing is sold or shared.',
    ],
  },
  {
    label: 'How you are counted',
    body: [
      'Umami is cookie-free. Repeat visits are counted using a salted hash that is derived from request data and rotates; it cannot be reversed into an identity and it does not follow you to another site. The result is a visitor count, not a visitor file.',
    ],
  },
  {
    label: 'If you ask us not to',
    body: [
      'We honour Do Not Track and Global Privacy Control. If your browser sends either signal, the tracking request receives no response body and nothing is written to our database. This is enforced on the server, not requested politely of the client.',
      'You can also block analytics.axionventures.com.au in your browser or a content blocker, or add ?analytics=off to any page once and this browser will stop sending analytics. The site works normally without it.',
    ],
  },
  {
    label: 'How long we keep it',
    body: [
      'Raw page-view and session records are deleted 24 months after the visit. Aggregated monthly numbers, which contain no individual record, may be kept longer so that year-on-year comparisons are possible.',
    ],
  },
  {
    label: 'Who else sees anything',
    body: [
      'Our web traffic passes through Cloudflare for delivery and attack protection; Cloudflare sees the requests it proxies, as any network operator does. Analytics records are stored only on our own infrastructure and are read only by Axion staff and Axion software agents acting under our instructions, with read-only access.',
      'We disclose nothing to advertisers, data brokers or analytics resellers, because we have nothing of that kind to disclose.',
    ],
  },
  {
    label: 'Other Axion sites',
    body: [
      'The same self-hosted analytics applies to slopcheck.axionventures.com.au and to Zetto. A venture that runs its own privacy notice states its own terms on its own pages.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="container mx-auto max-w-screen-xl px-4 py-16 md:py-24">
      <div className="mb-16 max-w-2xl">
        <p
          className="text-[10px] uppercase tracking-[0.12em] text-[#78716C] mb-4"
          style={monoStyle}
        >
          Privacy
        </p>
        <h1
          className="text-[clamp(2rem,5vw,3rem)] leading-tight text-[#1C1917] mb-5"
          style={serifStyle}
        >
          What we measure, and what we refuse to.
        </h1>
        <p className="text-base text-[#44403C] leading-relaxed" style={sansStyle}>
          This notice describes the measurement actually running on this site, not an aspiration.
          It is short because the configuration is short.
        </p>
        <p
          className="mt-6 text-[11px] uppercase tracking-[0.10em] text-[#A8A29E]"
          style={monoStyle}
        >
          Last updated 6 December 2026
        </p>
      </div>

      <div className="max-w-2xl flex flex-col gap-12">
        {sections.map((section) => (
          <section key={section.label} className="flex flex-col gap-4">
            <h2
              className="text-[10px] uppercase tracking-[0.12em] text-[#78716C]"
              style={monoStyle}
            >
              {section.label}
            </h2>
            {section.body.map((paragraph, index) => (
              <p
                key={index}
                className="text-base text-[#44403C] leading-relaxed"
                style={sansStyle}
              >
                {paragraph}
              </p>
            ))}
          </section>
        ))}

        <section className="flex flex-col gap-4 border-t pt-8" style={{ borderColor: 'rgba(28, 25, 23, 0.08)' }}>
          <h2
            className="text-[10px] uppercase tracking-[0.12em] text-[#78716C]"
            style={monoStyle}
          >
            Questions or a request
          </h2>
          <p className="text-base text-[#44403C] leading-relaxed" style={sansStyle}>
            Axion Ventures, ABN 31 279 957 127. Write to{' '}
            <a
              href="mailto:hello@axionventures.com.au"
              className="text-[#2563EB] hover:underline"
            >
              hello@axionventures.com.au
            </a>{' '}
            and say what you want to know or what you want removed. There is no account to close
            and no profile to delete, because we never built one.
          </p>
        </section>
      </div>
    </div>
  );
}
