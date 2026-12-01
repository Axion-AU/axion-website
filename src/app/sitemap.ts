import type { MetadataRoute } from 'next';
import { policies } from '@/lib/policies';
import { origin } from '@/lib/site';
import { ventures } from '@/lib/ventures';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/', '/about', '/ventures', '/services', '/assess', '/contact', '/policies',
    ...ventures.map(({ slug }) => `/ventures/${slug}`),
    ...['tie', 'zetto', 'sparc', 'magnetlab', 'merry-berry-acai'].map(slug => `/ventures/${slug}`),
    ...policies.map(({ slug }) => `/policies/${slug}`),
  ];
  return paths.map(path => ({ url: origin + path }));
}
