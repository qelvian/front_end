// Quick look: node tools/shoot.mjs <url> <width> <out.png> [full]
import { chromium } from '@playwright/test';

const [url, width = '1440', out = 'shot.png', full] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Number(width), height: 900 } });
const errors = [];
page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
page.on('pageerror', (err) => errors.push(err.message));
await page.goto(url, { waitUntil: 'networkidle' });
await page.evaluate(() => document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in')));
await page.waitForTimeout(1200);
await page.screenshot({ path: out, fullPage: full === 'full' });
if (errors.length) console.log('Console errors:\n' + errors.join('\n'));
await browser.close();
