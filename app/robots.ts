import type { MetadataRoute } from 'next';
import { SEARCH_ENABLED, SITE_ORIGIN } from './seo';

export const dynamic = 'force-static';
export default function robots(): MetadataRoute.Robots {
  return SEARCH_ENABLED
    ? { rules: { userAgent: '*', allow: '/', disallow: ['/auth/', '/_api/'] }, sitemap: `${SITE_ORIGIN}/sitemap.xml` }
    : { rules: { userAgent: '*', disallow: '/' } };
}
