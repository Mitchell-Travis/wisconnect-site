import { assetPath } from './assets';

// Only images with a measured, meaningful size saving are listed here.
const avifAssets = new Set([
  'Wisconnect-RECO.png',
  'ig-exquisite-catering-1280.webp', 'ig-exquisite-ribbon-640.webp', 'ig-exquisite-table-640.webp',
  'ig-ilava-outdoor-1280.webp', 'ig-ilava-sanaa-1200.webp', 'ig-momentum-latte-1280.webp',
  'ig-rahel-studio-1280.webp', 'ig-tiffany-kitchen-1280.webp',
  'ilava-chicago-fashion-week-cover-1400.webp', 'ilava-chicago-fashion-week-gallery-960.webp',
  'ilava-gallery-sneak-640.webp', 'momentum-cafe-960.webp', 'momentum-community-960.webp',
  'roseland-theatre-1240.webp', 'roseland-theatre-640.webp',
  'account-join-conversation-1200.webp', 'ig-momentum-latte-640.webp',
  'sector-wellness-1000.webp', 'story-enterprise-1400.webp', 'story-community-1400.webp',
  'map-rio.jpg', 'map-winneba.jpg', 'map-hanoi.jpg',
]);

export function avifAssetPath(file: string): string | undefined {
  return avifAssets.has(file) ? assetPath(file.replace(/\.(?:webp|png|jpe?g)$/i, '.avif')) : undefined;
}
