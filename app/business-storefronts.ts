// Paths resolve against the directory's official website. Keep prices and
// availability on the merchant's site so the previews cannot go stale.
type Feature = {
  title: string;
  path: string;
  image?: string;
  description?: string;
  action?: string;
};

type Storefront = {
  heading: string;
  summary: string;
  action: string;
  layout: 'fashion' | 'portfolio' | 'menu' | 'services';
  items: Feature[];
};

export const storefronts: Partial<Record<string, Storefront>> = {
  ilava: {
    heading: 'Shop the collection',
    summary: 'Browse handmade Tanzanian dresses, skirts and capes.',
    action: 'View product',
    layout: 'fashion',
    items: [
      { title: 'Sanaa African Print Maxi Dress', path: '/collections/core-collection/products/sanaa-african-print-maxi-dress', image: 'store-sanaa.webp' },
      { title: 'Jengo African Print Barrel Midi Skirt', path: '/collections/skirts/products/jengo-african-print-barrel-midi-skirt', image: 'store-jengo.webp' },
      { title: 'African Print Pencil Skirt', path: '/collections/skirts/products/african-print-pencil-skirt-1', image: 'store-pencil-skirt.webp' },
      { title: 'The Signature Cape', path: '/collections/capes/products/the-signature-cape-it-s-handled', image: 'store-cape.webp' },
    ],
  },
  bdavis: {
    heading: 'Selected projects',
    summary: 'See branding and web design projects for Chicago organizations.',
    action: 'View project',
    layout: 'portfolio',
    items: [
      { title: 'Polished Pebbles', path: '/portfolio_page/polished-pebbles/', image: 'store-pebbles.webp' },
      { title: 'Chicago Integrated Health', path: '/portfolio_page/chicago-integrated-health/', image: 'store-health.webp' },
      { title: 'Green Energy Justice Cooperative', path: '/portfolio_page/green-energy-justice-cooperative/', image: 'store-energy.webp' },
      { title: 'NBMBAA Chicago Chapter', path: '/portfolio_page/nbmbaa-chicago/', image: 'store-chicago.webp' },
    ],
  },
  momentum: {
    heading: 'On the menu',
    summary: 'Explore espresso drinks, breakfast sandwiches and locally roasted coffee.',
    action: 'View menu',
    layout: 'menu',
    items: [
      { title: 'Espresso bar', path: '/menu/#menu-section-3', image: 'ig-momentum-latte-640.webp' },
      { title: 'Breakfast sandwiches', path: '/menu/#menu-section-5', image: 'momentum-sandwich-960.webp' },
      { title: 'Coffee beans', path: '/menu/#menu-section-7', image: 'store-coffee.webp' },
      { title: 'Coffee catering', action: 'View catering', path: '/catering/', image: 'momentum-cafe-960.webp' },
    ],
  },
  'exquisite-catering': {
    heading: 'Catering menus',
    summary: 'Browse brunch, small bites and grazing table menus.',
    action: 'View menu',
    layout: 'menu',
    items: [
      { title: 'Breakfast & brunch', path: '/s/Breakfast-2024-5tbz.pdf', image: 'store-brunch.webp' },
      { title: 'Grazing tables', path: '/s/Grazing-Table.pdf', image: 'ig-exquisite-table-640.webp' },
      { title: 'Small bites', path: '/s/Exquisite-Small-Bites-2026.pdf', image: 'store-small-bites.webp' },
      { title: 'Sandwiches & wraps', path: '/s/Sandwiches-Wraps-2025.pdf', image: 'store-sandwiches.webp' },
    ],
  },
  'exquisite-kitchen': {
    heading: 'Kitchen rentals & workshops',
    summary: 'Find shared kitchen rentals and workshops for food entrepreneurs.',
    action: 'View details',
    layout: 'services',
    items: [
      { title: 'Shared kitchen rental', path: '/exquisitekitchens', description: 'Reserve daytime or evening kitchen space for baking, catering, cooking classes or meal prep.' },
      { title: 'License to Thrive', path: '/s/License-to-Thrive-100126.pdf', description: 'Explore a workshop series for food entrepreneurs preparing to work in a licensed commercial kitchen.' },
    ],
  },
};
