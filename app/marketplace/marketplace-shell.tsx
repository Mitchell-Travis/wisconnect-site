import type { ReactNode } from 'react';
import { PublicSiteShell } from '../public-site-shell';
import { MAIN_SITE_ORIGIN } from '../site-links';

export function MarketplaceShell({ children }: { children: ReactNode }) {
  return <PublicSiteShell mainSiteOrigin={MAIN_SITE_ORIGIN} marketplace>{children}</PublicSiteShell>;
}
