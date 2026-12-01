import type { Metadata } from 'next';

export const origin = 'https://axionventures.com.au';
export const email = 'hello@axionventures.com.au';
export const navigation = [
  { href: '/about', label: 'Our purpose' },
  { href: '/ventures', label: 'Ventures' },
  { href: '/services', label: 'Services' },
  { href: '/policies', label: 'Policies' },
  { href: '/contact', label: 'Contact' },
];

export function pageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: 'Axion Ventures',
      locale: 'en_AU',
      url: path,
      title: path === '/' ? title : `${title} | Axion Ventures`,
      description,
      images: [{ url: '/images/axion-banner.png', width: 1920, height: 1080 }],
    },
    twitter: { card: 'summary_large_image' },
  };
}
