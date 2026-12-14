// Screenshots of every section, form state and atlas state at 1440, 768 and 360 px,
// written to docs/screenshots/<width>/. Builds nothing: run npm run build first.
// Starts its own preview on port 4175 with a throwaway store, so the forms can be
// posted many times without meeting the rate limit or touching storage/local.
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const store = path.resolve('tests/.tmp/shots-private');
rmSync(store, { recursive: true, force: true });
mkdirSync(store, { recursive: true });
writeFileSync(
  path.join(store, 'config.php'),
  "<?php return ['salt' => 'screenshots', 'mail_mode' => 'log', 'rate_limit' => ['contact' => [1000, 600], 'newsletter' => [1000, 600], 'unsubscribe' => [1000, 600]]];",
);
const server = spawn('php', ['-S', '127.0.0.1:4175', '-t', 'dist', 'tools/router.php'], {
  stdio: 'ignore',
  env: { ...process.env, QELVIAN_PRIVATE_DIR: store },
});
const base = 'http://127.0.0.1:4175';
for (let i = 0; ; i++) {
  try {
    if ((await fetch(base + '/')).ok) break;
  } catch {}
  if (i > 50) throw new Error('preview did not start');
  await new Promise((r) => setTimeout(r, 200));
}
process.on('exit', () => server.kill());
process.on('uncaughtException', (error) => {
  console.error(error);
  process.exit(1);
});
const widths = [1440, 768, 360];
const sections = ['how-it-works', 'trace', 'teams', 'governance', 'why', 'plans', 'faq', 'contact'];
const out = 'docs/screenshots';
rmSync(out, { recursive: true, force: true });

// Sections off screen skip layout (content-visibility in base.css), so a full-page
// capture would show their placeholder heights. Lay everything out first.
const LAY_OUT_ALL = 'main .wrap { content-visibility: visible !important; }';
async function fullShot(target, path) {
  await target.addStyleTag({ content: LAY_OUT_ALL });
  await target.screenshot({ path, fullPage: true });
}

const browser = await chromium.launch();
for (const width of widths) {
  const dir = `${out}/${width}`;
  mkdirSync(dir, { recursive: true });
  const context = await browser.newContext({ viewport: { width, height: width < 768 ? 800 : 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const shot = (name, target = page) => target.screenshot({ path: `${dir}/${name}.png` });
  const home = async (hash = '') => {
    await page.goto(base + '/' + hash);
    await page.waitForFunction(() => {
      const node = document.querySelector('.atlas__node');
      return node && Object.keys(node).some((k) => k.startsWith('__reactProps'));
    });
  };

  await home();
  await fullShot(page, `${dir}/00-full-page.png`);
  await shot('01-hero');
  // A section taller than the screen is captured by stretching the viewport, which
  // would paint the fixed header (and the parked skip link) across its middle.
  const fixed = await page.addStyleTag({ content: '.site-header, .skip-link { visibility: hidden !important; }' });
  for (const [i, id] of sections.entries()) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.locator(`#${id}`).screenshot({ path: `${dir}/${String(i + 2).padStart(2, '0')}-section-${id}.png` });
  }
  await fixed.evaluate((el) => el.remove());
  await page.locator('#site-footer').screenshot({ path: `${dir}/11-footer.png` });

  // Atlas states
  const atlas = page.locator('.atlas');
  await home();
  await atlas.screenshot({ path: `${dir}/atlas-1-default.png` });
  if (width >= 768) {
    await page.locator('.atlas__node[data-id="pr1"]').hover();
    await atlas.screenshot({ path: `${dir}/atlas-2-hover-card.png` });
    await page.mouse.move(0, 0);
  }
  await page.locator('.atlas__node[data-id="d2"]').click();
  await page.mouse.move(0, 0);
  await atlas.screenshot({ path: `${dir}/atlas-3-pinned-panel.png` });
  await page.keyboard.press('Escape');
  await page.locator('.atlas__node[data-id="o1"]').focus();
  await page.keyboard.press('ArrowDown');
  await atlas.screenshot({ path: `${dir}/atlas-4-keyboard-focus.png` });
  await atlas.getByRole('button', { name: 'supplies', exact: true }).click();
  await atlas.getByRole('button', { name: 'documents', exact: true }).click();
  await atlas.screenshot({ path: `${dir}/atlas-5-filtered.png` });
  await atlas.getByRole('button', { name: 'Reset view' }).click();
  await atlas.getByLabel('Find an entity').fill('sensor');
  await atlas.screenshot({ path: `${dir}/atlas-6-search.png` });
  await atlas.getByRole('button', { name: 'Reset view' }).click();
  await atlas.getByRole('button', { name: 'Show as list' }).click();
  await atlas.screenshot({ path: `${dir}/atlas-7-list-view.png` });

  // Path tracer states
  const tracer = page.locator('#trace');
  await tracer.scrollIntoViewIfNeeded();
  await tracer.screenshot({ path: `${dir}/tracer-1-route.png` });
  await tracer.getByLabel('To', { exact: true }).selectOption('doc5');
  await tracer.screenshot({ path: `${dir}/tracer-2-no-connection.png` });
  await tracer.getByLabel('To', { exact: true }).selectOption('p1');
  await tracer.screenshot({ path: `${dir}/tracer-3-same-entity.png` });

  // Contact form states
  const sheet = page.locator('#contact-form');
  await sheet.scrollIntoViewIfNeeded();
  await sheet.screenshot({ path: `${dir}/form-contact-1-empty.png` });
  await sheet.getByRole('button', { name: 'Send message' }).click();
  await sheet.screenshot({ path: `${dir}/form-contact-2-errors.png` });
  await page.getByRole('link', { name: 'Talk to us about the Professional plan' }).click();
  await sheet.getByLabel('Name').fill('Screenshot Person');
  await sheet.getByLabel('Work email').fill('screens@example.test');
  await sheet.getByLabel('Organization').fill('Example Org');
  await sheet.getByLabel('Message').fill('We would like to map our departments and contracts.');
  await sheet.getByRole('checkbox').check();
  await sheet.screenshot({ path: `${dir}/form-contact-3-filled-plan-preselected.png` });
  await sheet.getByRole('button', { name: 'Send message' }).click();
  await page.getByRole('heading', { name: 'Message received' }).waitFor();
  await sheet.screenshot({ path: `${dir}/form-contact-4-success.png` });

  // Newsletter states
  const news = page.locator('.newsletter');
  const email = `screens-${width}-${Date.now()}@example.test`;
  await news.getByLabel(/Newsletter/).fill('not-an-email');
  await news.getByRole('button', { name: 'Subscribe' }).click();
  await news.screenshot({ path: `${dir}/form-newsletter-1-invalid.png` });
  await news.getByLabel(/Newsletter/).fill(email);
  await news.getByRole('button', { name: 'Subscribe' }).click();
  await news.getByText('is on the list').waitFor();
  await news.screenshot({ path: `${dir}/form-newsletter-2-success.png` });
  await news.getByLabel(/Newsletter/).fill(email);
  await news.getByRole('button', { name: 'Subscribe' }).click();
  await news.getByText('already on the list').waitFor();
  await news.screenshot({ path: `${dir}/form-newsletter-3-duplicate.png` });

  // Menu sheet on narrower screens
  if (width < 1101) {
    await home();
    await page.getByRole('button', { name: 'Menu' }).click();
    await shot('menu-open');
  }

  // Other pages
  for (const [name, route] of [['page-product', '/product'], ['page-privacy', '/privacy'], ['page-terms', '/terms'], ['page-unsubscribe', '/unsubscribe'], ['page-404', '/no-such-page']]) {
    await page.goto(base + route);
    await page.waitForLoadState('networkidle');
    await fullShot(page, `${dir}/${name}.png`);
  }
  await page.goto(`${base}/unsubscribe?token=${'c'.repeat(32)}`);
  await page.getByLabel('Unsubscribe code').waitFor();
  await page.waitForFunction(() => document.querySelector('#unsub-token')?.value.length === 32);
  await page.getByRole('button', { name: 'Unsubscribe me' }).click();
  await page.locator('#unsub-status').getByText('could not find').waitFor();
  await page.locator('.unsub').screenshot({ path: `${dir}/form-unsubscribe-unknown-code.png` });

  // Without JavaScript
  const noJs = await browser.newContext({ viewport: { width, height: 900 }, javaScriptEnabled: false });
  const plain = await noJs.newPage();
  // Style tags cannot be added with scripts off, so the override rides on the stylesheet.
  await plain.route('**/*.css', async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()) + '\n' + LAY_OUT_ALL });
  });
  await plain.goto(base + '/');
  await plain.screenshot({ path: `${dir}/nojs-full-page.png`, fullPage: true });
  await noJs.close();

  await context.close();
  console.log(`${width}px done`);
}
await browser.close();
server.kill(); // the preview would otherwise keep this process alive
