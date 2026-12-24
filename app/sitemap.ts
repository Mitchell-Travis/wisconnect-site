import type { MetadataRoute } from 'next';
import { businesses } from './businesses';
import { allCooperativeStories } from './cooperative-stories';
import { SEARCH_ENABLED, SITE_ORIGIN } from './seo';
import { MARKETPLACE_ORIGIN } from './site-links';

export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  if (!SEARCH_ENABLED) return [];
  return ['/', '/about/', `${MARKETPLACE_ORIGIN}/`, '/members/', '/businesses/', '/contact/', '/join/', '/terms/',
    ...businesses.map(item => `/businesses/${item.id}/`),
    ...allCooperativeStories.map(item => `/stories/${item.id}/`),
  ].map(path => ({ url: new URL(path, SITE_ORIGIN).href }));
}
