import "./globals.css";
import type { Metadata } from "next";
import { assetPath } from "./assets";
import { SEARCH_ENABLED, SITE_ORIGIN, SITE_DESCRIPTION } from './seo';

export const metadata: Metadata = {
  title: "WisConnect | Land · Capital · Communities",
  description: SITE_DESCRIPTION,
  metadataBase: new URL(SITE_ORIGIN),
  robots: { index: SEARCH_ENABLED, follow: SEARCH_ENABLED },
  icons: {
    icon: [32, 48, 192].map(size => ({ url: assetPath(`wisconnect-footer-icon-${size}.png`), type: 'image/png', sizes: `${size}x${size}` })),
    apple: { url: assetPath('wisconnect-footer-icon-180.png'), type: 'image/png', sizes: '180x180' },
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script id="dashboard-theme" dangerouslySetInnerHTML={{ __html: `(()=>{let theme;try{theme=localStorage.getItem('wisconnect-dashboard-theme')}catch{}document.documentElement.dataset.dashboardTheme=theme==='dark'||theme==='light'?theme:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'})()` }} /></head>
      <body>{children}</body>
    </html>
  );
}
