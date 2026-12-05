// Reproducible brand artwork for social previews; uses the approved logo.
import { createElement as h } from 'react';
import { ImageResponse } from 'next/og.js';
import { readFile, writeFile } from 'node:fs/promises';

const logo = `data:image/png;base64,${(await readFile('public/assets/wisconnect-logo-approved.png')).toString('base64')}`;
const box = (style, ...children) => h('div', { style: { display: 'flex', ...style } }, ...children);
const card = box({ width: '100%', height: '100%', background: '#29143f', color: '#fff', padding: 64, position: 'relative', fontFamily: 'sans-serif' },
  box({ position: 'absolute', top: 0, left: 0, width: 1200, height: 10, background: '#efc57a' }),
  box({ flexDirection: 'column', width: 720, justifyContent: 'space-between' },
    box({ fontSize: 31, fontWeight: 700, letterSpacing: 1 }, 'WisConnect'),
    box({ flexDirection: 'column', marginTop: 28 },
      box({ fontSize: 75, lineHeight: 1.06, letterSpacing: -3, fontWeight: 700 }, 'Land. Capital.'),
      box({ fontSize: 75, lineHeight: 1.06, letterSpacing: -3, fontWeight: 700, color: '#efc57a' }, 'Communities.'),
      box({ fontSize: 27, lineHeight: 1.4, marginTop: 28, maxWidth: 640, color: '#ede5f4' }, 'Black Women Business Development & Resource Center'),
    ),
    box({ fontSize: 24, color: '#d2bfdc', marginTop: 35 }, 'wisconnect.coop'),
  ),
  box({ position: 'absolute', top: 125, right: 52, width: 320, height: 380, borderRadius: 160, background: '#f7f2fa', alignItems: 'center', justifyContent: 'center' },
    h('img', { src: logo, width: 430, height: 285, alt: 'WisConnect' }),
  ),
);
const response = new ImageResponse(card, { width: 1200, height: 630 });
await writeFile('public/assets/wisconnect-share.png', Buffer.from(await response.arrayBuffer()));
console.log('Generated public/assets/wisconnect-share.png (1200 × 630).');
