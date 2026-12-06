import type { MetadataRoute } from 'next';
import { businesses } from './businesses';
import { allCooperativeStories } from './cooperative-stories';
import { SEARCH_ENABLED, SITE_ORIGIN } from './seo';

export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  if (!SEARCH_ENABLED) return [];
  return ['/', '/about/', '/marketplace/', '/members/', '/businesses/', '/contact/', '/join/', '/terms/',
    ...businesses.map(item => `/businesses/${item.id}/`),
    ...allCooperativeStories.map(item => `/stories/${item.id}/`),
  ].map(path => ({ url: `${SITE_ORIGIN}${path}` }));
}
