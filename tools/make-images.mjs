// Makes the logo, favicon set and Open Graph image from the owner's brand files in brand/,
// then writes small PNGs to public/. The brand SVGs wrap large embedded images, so they are
// never served as they are. Run after changing a brand file: node tools/make-images.mjs
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tokens = readFileSync(path.join(root, 'src/styles/tokens.css'), 'utf8');
const hex = (name) => tokens.match(new RegExp(`--${name}: (#[0-9A-Fa-f]{6})`))[1];
const c = { raspberry: hex('raspberry'), amber: hex('amber'), rust: hex('rust'), mint: hex('mint') };

// Mixes in sRGB the same way color-mix(in srgb, ...) does in tokens.css
const mix = (a, b, t) => {
  const pa = a.match(/\w\w/g).map((h) => parseInt(h, 16));
  const pb = b.match(/\w\w/g).map((h) => parseInt(h, 16));
  return '#' + pa.map((v, i) => Math.round(v * t + pb[i] * (1 - t)).toString(16).padStart(2, '0')).join('');
};
const ink = mix(c.raspberry, '#000000', 0.38);
const paper = mix(mix(c.mint, '#ffffff', 0.16), c.amber, 0.89);

const svgData = (file) => 'data:image/svg+xml;base64,' + readFileSync(path.join(root, 'brand', file)).toString('base64');
const out = (file) => path.join(root, 'public', file);

const browser = await chromium.launch();
const page = await browser.newPage();

/**
 * Draws a brand SVG large, trims the transparent margin, then scales it to each size asked for.
 * square: centre it on a square canvas with some padding. background: fill colour, or none.
 */
const render = (src, renderWidth, jobs) =>
  page.evaluate(
    async ({ src, renderWidth, jobs }) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const big = document.createElement('canvas');
      big.width = renderWidth;
      big.height = Math.round((renderWidth * img.naturalHeight) / img.naturalWidth);
      const g = big.getContext('2d');
      g.drawImage(img, 0, 0, big.width, big.height);
      const { data, width, height } = g.getImageData(0, 0, big.width, big.height);
      let x0 = width, y0 = height, x1 = 0, y1 = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (data[(y * width + x) * 4 + 3] > 8) {
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
        }
      }
      const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
      // Halve repeatedly so a big downscale stays sharp
      const scaleTo = (w, h) => {
        let cur = document.createElement('canvas');
        cur.width = cw;
        cur.height = ch;
        cur.getContext('2d').drawImage(big, x0, y0, cw, ch, 0, 0, cw, ch);
        while (cur.width / 2 > w) {
          const next = document.createElement('canvas');
          next.width = Math.round(cur.width / 2);
          next.height = Math.round(cur.height / 2);
          const ng = next.getContext('2d');
          ng.imageSmoothingQuality = 'high';
          ng.drawImage(cur, 0, 0, next.width, next.height);
          cur = next;
        }
        const fin = document.createElement('canvas');
        fin.width = w;
        fin.height = h;
        const fg = fin.getContext('2d');
        fg.imageSmoothingQuality = 'high';
        fg.drawImage(cur, 0, 0, w, h);
        return fin;
      };
      return jobs.map((job) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (job.square) {
          canvas.width = canvas.height = job.size;
          if (job.background) {
            ctx.fillStyle = job.background;
            ctx.fillRect(0, 0, job.size, job.size);
          }
          const room = job.size * (1 - 2 * job.pad);
          const k = Math.min(room / cw, room / ch);
          const w = Math.round(cw * k), h = Math.round(ch * k);
          ctx.drawImage(scaleTo(w, h), Math.round((job.size - w) / 2), Math.round((job.size - h) / 2));
        } else {
          const h = job.height, w = Math.round((cw * h) / ch);
          canvas.width = w;
          canvas.height = h;
          ctx.drawImage(scaleTo(w, h), 0, 0);
        }
        return { name: job.name, width: canvas.width, height: canvas.height, png: canvas.toDataURL('image/png').split(',')[1] };
      });
    },
    { src, renderWidth, jobs },
  );

const save = (results) => {
  const files = {};
  for (const r of results) {
    files[r.name] = { ...r, buffer: Buffer.from(r.png, 'base64') };
    if (r.name.endsWith('.png')) writeFileSync(out(r.name), files[r.name].buffer);
  }
  return files;
};

// Logo: drawn at twice the largest size it is shown (the footer, 4rem tall)
const logo = save(await render(svgData('Logo.svg'), 2400, [{ name: 'logo.png', height: 128 }]))['logo.png'];

const icons = save(
  await render(svgData('Favicon.svg'), 1600, [
    { name: 'favicon-32.png', square: true, size: 32, pad: 0.02 },
    { name: 'favicon-48', square: true, size: 48, pad: 0.02 },
    { name: 'apple-touch-icon.png', square: true, size: 180, pad: 0.1, background: '#ffffff' },
    { name: 'icon-192.png', square: true, size: 192, pad: 0.1, background: '#ffffff' },
    { name: 'icon-512.png', square: true, size: 512, pad: 0.1, background: '#ffffff' },
  ]),
);

// favicon.ico holds PNG images, which every current browser reads
const ico = (images) => {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach((im, i) => {
    const at = 6 + i * 16;
    head.writeUInt8(im.width >= 256 ? 0 : im.width, at);
    head.writeUInt8(im.height >= 256 ? 0 : im.height, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(im.buffer.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += im.buffer.length;
  });
  return Buffer.concat([head, ...images.map((im) => im.buffer)]);
};
writeFileSync(out('favicon.ico'), ico([icons['favicon-32.png'], icons['favicon-48']]));

// Embedded, because a page built with setContent cannot load local files
const font = (file) => 'data:font/woff2;base64,' + readFileSync(path.join(root, 'public/fonts', file)).toString('base64');
const ogHtml = `<!doctype html><html><head><style>
@font-face { font-family: B; src: url(${font('bricolage-grotesque-var.woff2')}); font-weight: 200 800; font-stretch: 75% 100%; }
@font-face { font-family: M; src: url(${font('dm-mono-500.woff2')}); }
body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: ${c.raspberry}; font-family: B; position: relative; }
.disc { position: absolute; right: -60px; top: 60px; width: 560px; height: 560px; border-radius: 50%; background: ${c.mint}; border: 6px solid ${ink}; box-shadow: 14px 14px 0 ${ink}; }
h1 { position: absolute; left: 70px; top: 190px; margin: 0; width: 580px; color: ${paper}; font-size: 86px; font-weight: 800; font-stretch: 75%; line-height: 0.92; letter-spacing: -2px; }
h1 span { background: ${c.mint}; color: ${ink}; padding: 0 12px; display: inline-block; transform: rotate(-2deg); }
.word { position: absolute; left: 70px; top: 52px; padding: 12px 20px; background: #ffffff; border: 5px solid ${ink}; box-shadow: 10px 10px 0 ${ink}; line-height: 0; }
.word img { height: 76px; }
.tag { position: absolute; left: 70px; bottom: 56px; font-family: M; color: ${c.mint}; font-size: 24px; letter-spacing: 1px; }
</style></head><body>
<div class="disc"></div>
<svg style="position:absolute;right:0;top:0" width="620" height="630" viewBox="0 0 620 630">
  <path d="M170 210 Q300 150 420 250" stroke="${ink}" stroke-width="26" fill="none" stroke-linecap="round"/>
  <path d="M170 210 Q300 150 420 250" stroke="${c.raspberry}" stroke-width="16" fill="none" stroke-linecap="round"/>
  <path d="M420 250 Q380 400 260 470" stroke="${ink}" stroke-width="26" fill="none" stroke-linecap="round"/>
  <path d="M420 250 Q380 400 260 470" stroke="${c.amber}" stroke-width="16" fill="none" stroke-linecap="round"/>
  <path d="M170 210 Q160 350 260 470" stroke="${ink}" stroke-width="26" fill="none" stroke-linecap="round"/>
  <path d="M170 210 Q160 350 260 470" stroke="${c.rust}" stroke-width="16" fill="none" stroke-linecap="round"/>
  <circle cx="178" cy="218" r="62" fill="${ink}"/><circle cx="170" cy="210" r="62" fill="${c.raspberry}" stroke="${ink}" stroke-width="6"/>
  <rect x="378" y="208" width="96" height="96" fill="${ink}"/><rect x="370" y="200" width="96" height="96" fill="${c.amber}" stroke="${ink}" stroke-width="6"/>
  <path d="M268 398 L338 520 H198 Z" fill="${ink}"/><path d="M260 390 L330 512 H190 Z" fill="${paper}" stroke="${ink}" stroke-width="6"/>
</svg>
<div class="word"><img src="data:image/png;base64,${logo.png}" alt=""></div>
<h1>See who owns each record and everything it <span>touches.</span></h1>
<p class="tag">KNOWLEDGE AND RELATIONSHIP RECORDS</p>
</body></html>`;

const og = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await og.setContent(ogHtml, { waitUntil: 'load' });
await og.evaluate(() => document.fonts.ready);
await og.screenshot({ path: out('og-image.png') });
await browser.close();

writeFileSync(
  out('site.webmanifest'),
  JSON.stringify(
    {
      name: 'Qelvian',
      short_name: 'Qelvian',
      start_url: '/',
      display: 'browser',
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    null,
    2,
  ) + '\n',
);
console.log(`Images written to public/ (logo ${logo.width}x${logo.height})`);
