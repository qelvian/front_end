// Lighthouse for every route, mobile and desktop, against a running preview (npm run serve).
//   node tools/lighthouse.mjs [baseUrl]
//
// Each route is audited three times in a fresh browser and the run with the median
// performance score is kept, as Lighthouse recommends: one run on a busy machine is noise.
import { chromium } from '@playwright/test';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://127.0.0.1:4173';
const runs = 3;
// noindex: SEO is not judged, the page asks not to be indexed on purpose.
const routes = [
  { path: '/', noindex: false },
  { path: '/product', noindex: false },
  { path: '/privacy', noindex: false },
  { path: '/terms', noindex: false },
  { path: '/unsubscribe', noindex: true },
];
const categories = ['performance', 'accessibility', 'best-practices', 'seo'];
mkdirSync('docs/lighthouse', { recursive: true });

// Chromium is started through Playwright: on some Windows set-ups a Chrome started by
// chrome-launcher is closed by policy a second after it starts.
const port = 9333;

async function audit(url, form) {
  const browser = await chromium.launch({ args: [`--remote-debugging-port=${port}`] });
  try {
    const result = await lighthouse(
      url,
      { port, hostname: '127.0.0.1', output: 'json', logLevel: 'error', onlyCategories: categories },
      form === 'desktop' ? desktopConfig : undefined,
    );
    if (result.lhr.runtimeError) throw new Error(`${url}: ${result.lhr.runtimeError.message}`);
    return result;
  } finally {
    await browser.close();
  }
}

const rows = [];
let low = 0;
for (const form of ['mobile', 'desktop']) {
  for (const route of routes) {
    const results = [];
    for (let i = 0; i < runs; i++) results.push(await audit(base + route.path, form));
    results.sort((a, b) => a.lhr.categories.performance.score - b.lhr.categories.performance.score);
    const result = results[Math.floor(runs / 2)];
    const scores = categories.map((c) => Math.round(result.lhr.categories[c].score * 100));
    const judged = route.noindex ? scores.slice(0, 3) : scores;
    if (judged.some((s) => s < 90)) low++;
    const shown = scores.map((s, i) => (route.noindex && categories[i] === 'seo' ? `${s} (noindex)` : s));
    rows.push(`| ${form} | ${route.path} | ${shown.join(' | ')} |`);
    console.log(`${form.padEnd(7)} ${route.path.padEnd(12)} ${categories.map((c, i) => `${c} ${shown[i]}`).join('  ')}`);
    const slug = `${form}-${route.path.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'home'}`;
    writeFileSync(`docs/lighthouse/${slug}.json`, result.report);
  }
}

// The 404 page cannot be scored: Lighthouse stops on a 404 status, which is the right answer.
// Check instead that it really returns 404.
const missing = await fetch(`${base}/no-such-page`);
const notFound = missing.status === 404;
if (!notFound) low++;
console.log(`404 page     status ${missing.status}${notFound ? '' : ' (expected 404)'}`);

writeFileSync(
  'docs/lighthouse/SUMMARY.md',
  `# Lighthouse

Run against the local PHP preview (${base}), which has no compression or HTTP/2, so the
live host should score the same or better on performance. Each row is the median of
${runs} runs in a fresh browser. Scores move a few points between runs on a busy machine.

| Form | Route | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- |
${rows.join('\n')}

/unsubscribe is marked noindex on purpose, so its SEO score is not held to 90.
The 404 page answers with status ${missing.status}; Lighthouse does not score pages that return 404.
`,
);
console.log(low ? `\n${low} result(s) below 90` : '\nEvery scored route is 90 or more in all four categories');
process.exit(low ? 1 : 0);
