import "./globals.css";
import "./type-system.css";
import type { Metadata } from "next";
import localFont from 'next/font/local';
import { assetPath } from "./assets";
import { SEARCH_ENABLED, SITE_ORIGIN, SITE_TITLE, SITE_DESCRIPTION } from './seo';

const uiFont = localFont({
  src: [
    { path: './fonts/CashSans-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/CashSans-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/CashSans-600.woff2', weight: '600', style: 'normal' },
    { path: './fonts/CashSans-700.woff2', weight: '700', style: 'normal' },
  ],
  display: 'swap', variable: '--font-square-sans',
});
const displayFont = localFont({
  src: './fonts/ExactBlock-400.woff2', weight: '400', style: 'normal',
  display: 'swap', variable: '--font-square-display', adjustFontFallback: 'Times New Roman',
});
const monoFont = localFont({
  src: './fonts/CashSansMono-500.woff2', weight: '500', style: 'normal',
  display: 'swap', variable: '--font-square-mono', preload: false, adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: SITE_TITLE,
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
    <html lang="en" className={`${uiFont.variable} ${displayFont.variable} ${monoFont.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script id="dashboard-theme" dangerouslySetInnerHTML={{ __html: `(()=>{let theme;try{theme=localStorage.getItem('wisconnect-dashboard-theme')}catch{}document.documentElement.dataset.dashboardTheme=theme==='dark'||theme==='light'?theme:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'})()` }} /></head>
      <body data-type-system="square">{children}</body>
    </html>
  );
}
