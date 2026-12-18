import type { PublicBusiness } from '../businesses';
import { businessProfile } from '../business-profiles';
import { memberProfiles } from '../member-profiles';
import { SITE_ORIGIN, SITE_NAME } from '../seo';

// Roles at the listed business are distinct from roles in the cooperative.
const roles: Partial<Record<string, string>> = {
  bdavis: 'Founder',
  bunnyland: 'Managing owner',
  'exquisite-catering': 'Founder',
  'exquisite-kitchen': 'Founder',
  ilava: 'Founder',
  momentum: 'Co-founder',
  zead: 'Partner',
};

export function businessInfo(business: PublicBusiness) {
  const member = memberProfiles.find(person => person.name === business.profile);
  const role = roles[business.id];
  const photo = businessProfile(business).photos[0];
  const image = photo.credit.startsWith('Illustrative') ? undefined : {
    url: new URL(photo.src, SITE_ORIGIN + '/assets/').href,
    alt: photo.alt,
  };
  const path = `/businesses/${business.id}/`;
  const url = SITE_ORIGIN + path;
  const portrait = member && `${member.image}-studio-320.webp`;
  const person = member && {
    '@type': 'Person',
    '@id': `${SITE_ORIGIN}/members/#${member.image}`,
    name: member.name,
    image: `${SITE_ORIGIN}/assets/${portrait}`,
    jobTitle: role,
    affiliation: { '@id': SITE_ORIGIN + '/#organization', '@type': 'Organization', name: SITE_NAME },
    worksFor: { '@id': url + '#business' },
  };
  const founders = person && (role === 'Founder' || role === 'Co-founder')
    ? [person, ...(business.id === 'momentum' ? [{ '@type': 'Person', name: 'Tracy Powell' }] : [])]
    : undefined;
  const organization = {
    '@type': 'Organization',
    '@id': url + '#business',
    name: business.name,
    url: business.website || url,
    mainEntityOfPage: url,
    image: image?.url,
    description: business.description,
    location: { '@type': 'Place', name: business.location === business.country ? business.country : business.location + ', ' + business.country },
    founder: founders,
  };
  return { member, role, portrait, path, url, image, person, organization };
}

export function businessData({ url, organization, person }: ReturnType<typeof businessInfo>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    url,
    name: organization.name + ' | ' + SITE_NAME,
    isPartOf: { '@id': SITE_ORIGIN + '/#website', '@type': 'WebSite', name: SITE_NAME, url: SITE_ORIGIN + '/' },
    publisher: { '@id': SITE_ORIGIN + '/#organization', '@type': 'Organization', name: SITE_NAME },
    mainEntity: organization,
    mentions: person && !organization.founder ? person : undefined,
  };
}
