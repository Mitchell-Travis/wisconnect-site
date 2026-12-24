import { businesses } from '../businesses';
import { businessInfo } from '../businesses/business-info';
import { storefronts } from '../business-storefronts';
import { MAIN_SITE_ORIGIN, MARKETPLACE_ORIGIN } from '../site-links';

const categories = [
  { id: 'ilava', label: 'Fashion', featured: 'store-cape.webp', cover: 'ig-rahel-studio-1280.webp', alt: 'Rahel Mwitula-Williams in the ILAVA studio', description: 'Handmade Tanzanian fashion, expressive prints and everyday statement pieces.' },
  { id: 'momentum', label: 'Coffee', featured: 'ig-momentum-latte-640.webp', cover: 'momentum-community-960.webp', alt: 'The welcoming interior of Momentum Coffee', description: 'Locally roasted coffee, breakfast favourites and a welcoming place to connect.' },
  { id: 'exquisite-catering', label: 'Catering', featured: 'store-brunch.webp', cover: 'ig-exquisite-catering-1280.webp', alt: 'An event spread prepared by Exquisite Catering Co.', description: 'Thoughtfully prepared menus for gatherings, celebrations and memorable moments.' },
  { id: 'bdavis', label: 'Design', featured: 'store-pebbles.webp', cover: 'bdavis-three-women-1200.webp', alt: 'Women together at a BDavis Designs community event', description: 'Branding, web design and creative direction for businesses with a vision.' },
];

// Use the same product and menu destinations as the public business profiles.
export const marketplaceCollections = categories.flatMap(({ id, label, featured, cover, alt, description }) => {
  const business = businesses.find(item => item.id === id);
  const store = storefronts[id];
  if (!business?.website || !store) return [];
  const { portrait, path, member } = businessInfo(business);
  const items = store.items.flatMap(item => item.image ? [{
    title: item.title,
    image: item.image,
    href: new URL(item.path, business.website).href,
    action: item.action ?? store.action,
  }] : []);
  return [{ id, label, featured, cover, alt, description, founder: member?.name, name: business.name, portrait, path: `${MARKETPLACE_ORIGIN}/storefronts/${id}/`, profilePath: `${MAIN_SITE_ORIGIN}${path}`, website: business.website, heading: store.heading, items }];
});


export type MarketplaceCollection = (typeof marketplaceCollections)[number];
