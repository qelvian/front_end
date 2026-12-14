import { test as base, expect, type Page } from '@playwright/test';

// Every test fails on a console error, an uncaught exception or a missing asset.
export const test = base.extend<{ watch: void }>({
  watch: [
    async ({ page }, use) => {
      // The office maps are Google iframes. Tests never reach Google: a local stand-in answers.
      await page.route(/^https:\/\/(www|maps)\.google\.com\//, (route) =>
        route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>map</title>' }),
      );
      const problems: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() !== 'error') return;
        // Chrome reports expected 4xx answers (refused form posts, the 404 page) as console errors
        const at = msg.location().url;
        if (msg.text().startsWith('Failed to load resource') && (at.includes('/api/') || at === page.url())) return;
        problems.push(`console: ${msg.text()} ${at}`);
      });
      page.on('pageerror', (err) => problems.push(`error: ${err.message}`));
      page.on('response', (res) => {
        const url = new URL(res.url());
        // Unknown pages and refused form posts are expected to answer with 4xx
        const expected = url.pathname.startsWith('/api/') || res.request().resourceType() === 'document';
        if (res.status() >= 400 && !expected) problems.push(`${res.status()} ${url.pathname}`);
      });
      await use();
      expect(problems, problems.join('\n')).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export const isPhone = (page: Page) => (page.viewportSize()?.width ?? 1440) < 768;
export const hasSideNav = (page: Page) => (page.viewportSize()?.width ?? 1440) > 1100;

/** Opens the home page with motion off, so reveals do not hide anything mid-test. */
export async function openHome(page: Page, hash = '') {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/' + hash);
  await page.waitForFunction(() => document.querySelector('.atlas__node') !== null);
  // Wait until hydration has wired up the atlas
  await page.waitForFunction(() => {
    const node = document.querySelector('.atlas__node');
    return node && Object.keys(node).some((k) => k.startsWith('__reactProps'));
  });
}
