import type { Metadata, Viewport } from 'next';
import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import './globals.css';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Toaster } from '@/components/ui/toaster';
import { email, origin } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: { default: 'Axion Ventures', template: '%s | Axion Ventures' },
};
export const viewport: Viewport = { themeColor: '#f8f6f3' };

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${origin}/#organisation`,
      name: 'Axion Ventures',
      url: origin,
      logo: `${origin}/images/axion-logo.png`,
      email,
      sameAs: ['https://www.linkedin.com/company/axionventures-au', 'https://github.com/axion-au'],
      founder: { '@type': 'Person', name: 'Ethan Cornwill' },
    },
    {
      '@type': 'WebSite',
      url: origin,
      name: 'Axion Ventures',
      inLanguage: 'en-AU',
      publisher: { '@id': `${origin}/#organisation` },
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-AU">
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <Toaster />
      </body>
    </html>
  );
}
