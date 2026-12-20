import type { Metadata } from 'next';

export const SITE_ORIGIN = 'https://wisconnect.coop';
export const SITE_NAME = 'WisConnect';
export const SITE_ALTERNATE_NAME = 'WisConnect Holding Cooperative';
export const SITE_TITLE = 'WisConnect | Black Women-Owned Business Cooperative';
export const SITE_DESCRIPTION = 'WisConnect is a Black women-owned holding cooperative connecting businesses across Africa and the diaspora through shared knowledge and community ownership.';
// Keep previews and the GitHub Pages fallback out of the search index.
export const SEARCH_ENABLED = process.env.NEXT_PUBLIC_APP_ORIGIN === SITE_ORIGIN;
export const SHARE_IMAGE = `${SITE_ORIGIN}/assets/wisconnect-community-share.jpg`;

export function publicMetadata(path: string, title: string, description: string): Metadata {
  const url = `${SITE_ORIGIN}${path}`;
  return {
    title, description,
    alternates: { canonical: url },
    robots: { index: SEARCH_ENABLED, follow: SEARCH_ENABLED, ...(SEARCH_ENABLED && { googleBot: { 'max-image-preview': 'large' as const } }) },
    openGraph: { type: 'website', locale: 'en_US', siteName: SITE_NAME, title, description, url,
      images: [{ url: SHARE_IMAGE, type: 'image/jpeg', width: 1200, height: 630, alt: 'Women celebrating together at an ILAVA event. WisConnect connects Black women entrepreneurs across Africa and the diaspora.' }] },
    twitter: { card: 'summary_large_image', title, description, images: [SHARE_IMAGE] },
  };
}

export const organizationData = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${SITE_ORIGIN}/#website`, url: `${SITE_ORIGIN}/`, name: SITE_NAME,
      alternateName: SITE_ALTERNATE_NAME, inLanguage: 'en',
      publisher: { '@id': `${SITE_ORIGIN}/#organization` } },
    { '@type': 'Organization', '@id': `${SITE_ORIGIN}/#organization`, name: SITE_NAME,
      alternateName: SITE_ALTERNATE_NAME,
      url: `${SITE_ORIGIN}/`, description: SITE_DESCRIPTION,
      logo: { '@type': 'ImageObject', '@id': `${SITE_ORIGIN}/#logo`,
        url: `${SITE_ORIGIN}/assets/wisconnect-logo-approved.png`, width: 1600, height: 1088,
        caption: SITE_NAME },
      sameAs: ['https://www.instagram.com/_wisconnect_/', 'https://www.linkedin.com/in/wisconnect-holding-cooperative-lwca-57859944a/'] },
  ],
};
