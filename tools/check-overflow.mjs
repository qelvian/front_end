// Lists anything wider than the viewport, or cut off at its edge (bands clip sideways
// overflow, so a too-wide card does not widen the page but is still cut off).
//   node tools/check-overflow.mjs [baseUrl] [path]
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://127.0.0.1:4173';
const route = process.argv[3] ?? '/';
const browser = await chromium.launch();
let failed = false;
for (const width of [360, 390, 768, 1024, 1440]) {
  // Reduced motion: measure the settled layout, not elements waiting to slide in
  const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
  await page.goto(base + route, { waitUntil: 'networkidle' });
  const report = await page.evaluate(() => {
    // Lay out every section, including those skipped off screen
    document.documentElement.classList.add('cv-off');
    const items = [];
    for (const el of document.querySelectorAll('body *')) {
      // Elements inside a sideways scroller are allowed past the edge
      if (el.closest('.teams__strip, .atlas__list, [hidden], .hp, .band-edge, .skip-link')) continue;
      const r = el.getBoundingClientRect();
      if (r.width && r.right > innerWidth + 1) {
        items.push(`${el.tagName.toLowerCase()}.${String(el.className?.baseVal ?? el.className).split(' ')[0]} right=${Math.round(r.right)}`);
      }
    }
    return { scroll: document.documentElement.scrollWidth, items: items.slice(0, 8) };
  });
  const bad = report.scroll > width || report.items.length > 0;
  failed ||= bad;
  console.log(`${width}px: page ${report.scroll}px${bad ? ' OVERFLOW' : ''}${bad && report.items.length ? '\n  ' + report.items.join('\n  ') : ''}`);
  await page.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
