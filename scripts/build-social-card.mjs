// Reproducible photo-led social preview and browser icons using approved site assets.
import { createElement as h } from 'react';
import { ImageResponse } from 'next/og.js';
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const logo = `data:image/png;base64,${(await readFile('public/assets/wisconnect-logo-approved.png')).toString('base64')}`;
// ImageResponse requires a PNG/JPEG input; preserve the existing photograph.
const photo = `data:image/png;base64,${(await sharp('public/assets/ilava-chicago-fashion-week-gallery-960.webp').png().toBuffer()).toString('base64')}`;
const box = (style, ...children) => h('div', { style: { display: 'flex', ...style } }, ...children);
const card = box({ width: '100%', height: '100%', background: '#f7f3ec', color: '#29143f', position: 'relative', fontFamily: 'sans-serif' },
  box({ width: 490, padding: '46px 42px', flexDirection: 'column', justifyContent: 'space-between' },
    box({ fontSize: 29, fontWeight: 700, letterSpacing: -1 }, 'WisConnect'),
    box({ flexDirection: 'column' },
      box({ fontSize: 49, lineHeight: 1.08, letterSpacing: -2, fontWeight: 700 }, 'Independent businesses.'),
      box({ fontSize: 49, lineHeight: 1.08, letterSpacing: -2, fontWeight: 700, marginTop: 10, color: '#694b83' }, 'Shared possibilities.'),
      box({ fontSize: 25, lineHeight: 1.4, marginTop: 28, color: '#51465c' }, 'Connecting Black women entrepreneurs across Africa and the diaspora.'),
    ),
    box({ fontSize: 21, color: '#694b83' }, 'wisconnect.coop'),
  ),
  h('img', { src: photo, width: 710, height: 630, style: { objectFit: 'cover', objectPosition: '50% 48%' } }),
);
const response = new ImageResponse(card, { width: 1200, height: 630 });
await writeFile('public/assets/wisconnect-community-share.png', Buffer.from(await response.arrayBuffer()));

// The original artwork is 1600 x 1088 with transparent side margins.
// Center it on a square canvas without changing the logo's proportions or drawing.
for (const size of [32, 48, 180, 192]) {
  const imageWidth = size * 1600 / 1088;
  const icon = box({ width: size, height: size, position: 'relative', overflow: 'hidden', background: '#fff', borderRadius: size / 2 },
    h('img', { src: logo, width: imageWidth, height: size, style: { position: 'absolute', top: 0, left: (size - imageWidth) / 2 } }),
  );
  const iconResponse = new ImageResponse(icon, { width: size, height: size });
  await writeFile(`public/assets/wisconnect-footer-icon-${size}.png`, Buffer.from(await iconResponse.arrayBuffer()));
}
console.log('Generated photo-led social preview (1200 × 630) and footer-logo icons (32/48/180/192).');
