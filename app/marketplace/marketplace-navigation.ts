import { MAIN_SITE_ORIGIN, MARKETPLACE_ORIGIN } from '../site-links';

const market = (path: string) => `${MARKETPLACE_ORIGIN}${path}`;
export const marketplaceNavigation = [
  { label: 'Browse', groups: [
    { title: 'Find your next favourite', links: [
      { label: 'Fashion', description: 'Express yourself with ILAVA.', href: market('/?category=ilava#storefronts') },
      { label: 'Coffee', description: 'Everyday rituals with Momentum Coffee.', href: market('/?category=momentum#storefronts') },
    ] },
    { title: 'Made with care', links: [
      { label: 'Catering', description: 'Gather around Exquisite Catering Co.', href: market('/?category=exquisite-catering#storefronts') },
      { label: 'Design', description: 'Make room for your vision with BDavis Designs.', href: market('/?category=bdavis#storefronts') },
    ] },
  ], feature: { image: 'ig-ilava-outdoor-1280.webp', title: 'Good finds. Shared possibilities.', description: 'Discover fashion, food and design from independent businesses in our cooperative.' } },
  { label: 'Our businesses', groups: [
    { title: 'Style & everyday rituals', links: [
      { label: 'ILAVA', description: 'Fashion rooted in culture and self-expression.', href: market('/storefronts/ilava/') },
      { label: 'Momentum Coffee', description: 'Good coffee and a place to connect.', href: market('/storefronts/momentum/') },
    ] },
    { title: 'Food & creative spaces', links: [
      { label: 'Exquisite Catering Co.', description: 'Food for the moments that bring us together.', href: market('/storefronts/exquisite-catering/') },
      { label: 'BDavis Designs', description: 'Thoughtful design for your spaces and ideas.', href: market('/storefronts/bdavis/') },
    ] },
  ], feature: { image: 'bdavis-group-1400.webp', title: 'Meet the people behind the businesses.', description: 'Explore their storefronts, discover their work and find something that speaks to you.' } },
  { label: 'Marketplace', groups: [
    { title: 'Explore & discover', links: [
      { label: 'Preview the marketplace', description: 'Browse what our member businesses offer.', href: market('/#preview') },
      { label: 'Marketplace FAQ', description: 'How to explore today and what comes next.', href: market('/#marketplace-faq') },
    ] },
    { title: 'Stay connected', links: [
      { label: 'Bring your business', description: 'Ask about being part of the marketplace.', href: `${MAIN_SITE_ORIGIN}/contact/?support=marketplace` },
      { label: 'About WisConnect', description: 'Meet the cooperative behind the marketplace.', href: `${MAIN_SITE_ORIGIN}/about/` },
    ] },
  ], feature: { image: 'momentum-community-960.webp', title: 'Independent businesses. One shared marketplace.', description: 'Our marketplace is coming soon. Join the waitlist for an email when it opens.' } },
] as const;
