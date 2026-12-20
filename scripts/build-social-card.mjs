// Reproducible photo-led social preview and browser icons using approved site assets.
import { createElement as h } from 'react';
import { ImageResponse } from 'next/og.js';
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const logo = `data:image/png;base64,${(await readFile('public/assets/wisconnect-logo-approved.png')).toString('base64')}`;
const wordmark = `data:image/png;base64,${(await sharp('public/assets/logo-nav.webp').png().toBuffer()).toString('base64')}`;
// The approved seal has transparent side margins on a 1600 × 1088 canvas.
function seal(size, position = {}) {
  const imageWidth = size * 1600 / 1088;
  return box({ width: size, height: size, position: 'relative', overflow: 'hidden', background: '#fff', borderRadius: size / 2, ...position },
    h('img', { src: logo, width: imageWidth, height: size, style: { position: 'absolute', top: 0, left: (size - imageWidth) / 2 } }),
  );
}
// ImageResponse requires a PNG/JPEG input; preserve the existing photograph.
const photo = `data:image/png;base64,${(await sharp('public/assets/ilava-chicago-fashion-week-gallery-960.webp').png().toBuffer()).toString('base64')}`;
const box = (style, ...children) => h('div', { style: { display: 'flex', ...style } }, ...children);
const card = box({ width: '100%', height: '100%', background: '#f7f3ec', color: '#29143f', position: 'relative', fontFamily: 'sans-serif' },
  box({ width: 490, padding: '46px 42px', flexDirection: 'column', justifyContent: 'space-between' },
    h('img', { src: wordmark, width: 264, height: 88, style: { marginLeft: -13, marginTop: -24 } }),
    box({ flexDirection: 'column' },
      box({ fontSize: 49, lineHeight: 1.08, letterSpacing: -2, fontWeight: 700 }, 'Independent businesses.'),
      box({ fontSize: 49, lineHeight: 1.08, letterSpacing: -2, fontWeight: 700, marginTop: 10, color: '#694b83' }, 'Shared possibilities.'),
      box({ width: 350, fontSize: 25, lineHeight: 1.4, marginTop: 24, color: '#51465c' }, 'Connecting Black women entrepreneurs across Africa and the diaspora.'),
    ),
    box({ fontSize: 21, color: '#694b83' }, 'wisconnect.coop'),
  ),
  h('img', { src: photo, width: 710, height: 630, style: { objectFit: 'cover', objectPosition: '50% 48%' } }),
  // Keep the seal inside the central square when a client crops the wide card.
  seal(156, { position: 'absolute', left: 412, bottom: 36 }),
);
const response = new ImageResponse(card, { width: 1200, height: 630 });
// Keep the photo-led preview below WhatsApp's 600 KB limit. Preserve the
// previous images on disk so older shares can still resolve their cached URLs.
const preview = await sharp(Buffer.from(await response.arrayBuffer()))
  .jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: '4:4:4' })
  .toBuffer();
if (preview.length >= 600_000) throw new Error('Social preview must be under 600 KB.');
await writeFile('public/assets/wisconnect-community-logo.jpg', preview);

for (const size of [32, 48, 180, 192]) {
  const iconResponse = new ImageResponse(seal(size), { width: size, height: size });
  await writeFile(`public/assets/wisconnect-footer-icon-${size}.png`, Buffer.from(await iconResponse.arrayBuffer()));
}
console.log(`Generated social preview (1200 × 630, ${preview.length} bytes) and footer-logo icons (32/48/180/192).`);
