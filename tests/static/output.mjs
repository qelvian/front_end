// Checks on the source and on the pre-rendered output in dist/. Run after `npm run build`.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const failures = [];
const fail = (check, detail) => failures.push(`${check}: ${detail}`);
let checks = 0;
const check = (name, fn) => {
  checks++;
  const before = failures.length;
  fn();
  console.log(`${failures.length === before ? 'ok  ' : 'FAIL'} ${name}`);
};

const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
};
const read = (file) => readFileSync(file, 'utf8');
const deploy = 'dist';
if (!existsSync(deploy)) throw new Error('Run npm run build first');

const pages = ['index.html', 'product.html', 'privacy.html', 'terms.html', '404.html'];
const services = JSON.parse(read('src/data/services.json'));
const doms = Object.fromEntries(pages.map((p) => [p, new JSDOM(read(path.join(deploy, p)))]));
const sourceFiles = walk('src').concat(walk('server')).filter((f) => /\.(tsx?|css|json|php|template)$/.test(f));

// The product page is Pavith's design, taken as written: its wording (long dashes, the
// proposed NVIDIA roadmap, "semantic" and "runs on") is not held to the home page's word rules.
const productFiles = /(Product\.(tsx|css)|ProductPreview\.(tsx|css)|product\.html)$/;
const notProduct = (file) => !productFiles.test(file);

/** Visible text of a document: no scripts, no structured data. */
function visibleText(dom) {
  const body = dom.window.document.body.cloneNode(true);
  body.querySelectorAll('script, style, noscript').forEach((el) => el.remove());
  return body.textContent.replace(/\u2011/g, '-').replace(/\s+/g, ' ');
}

check('no filler words, long dashes or lorem ipsum in source or output', () => {
  const banned = /\b(revolutioni[sz]e\w*|unlock\w*|seamless\w*|cutting-edge|game-changing|empower\w*|next-generation|supercharge\w*|leverag\w*|synerg\w*|holistic\w*|lorem|ipsum)\b|[—–]/i;
  for (const file of sourceFiles.concat(pages.map((p) => path.join(deploy, p)))) {
    const text = read(file);
    const hit = notProduct(file) ? text.match(banned) : text.match(/\b(revolutioni[sz]e\w*|unlock\w*|seamless\w*|cutting-edge|game-changing|empower\w*|next-generation|supercharge\w*|leverag\w*|synerg\w*|holistic\w*|lorem|ipsum)\b/i);
    if (hit) fail('banned', `${file}: "${hit[0]}"`);
  }
});

check('no AI, ingestion, sync or integration claims in visible text', () => {
  const claims = /AI-powered|machine learning|real-time sync|integrates with|powered by|built with|runs on|synchronizes|syncs with your|connects to your (company )?(systems|databases)/i;
  for (const [page, dom] of Object.entries(doms)) {
    if (page === 'product.html') continue;
    const hit = visibleText(dom).match(claims);
    if (hit) fail('claims', `${page}: "${hit[0]}"`);
  }
  // Semantic search may only be named where we say it is not included.
  for (const page of ['index.html']) {
    for (const el of doms[page].window.document.querySelectorAll('body *')) {
      if (el.children.length) continue;
      if (/semantic/i.test(el.textContent) && !el.closest('#faq, .hero__tab--not, .product-not__list')) {
        fail('claims', `${page}: "semantic" outside the does-not lists and FAQ: ${el.textContent.trim()}`);
      }
    }
  }
});

check('NVIDIA is named only on the product page roadmap', () => {
  for (const [page, dom] of Object.entries(doms)) {
    if (page === 'product.html') continue;
    if (/nvidia/i.test(dom.window.document.documentElement.outerHTML)) fail('nvidia', `${page} names NVIDIA`);
  }
});

check('colours: no hex values outside tokens.css', () => {
  for (const file of sourceFiles) {
    if (file.endsWith(path.join('styles', 'tokens.css'))) continue;
    const text = read(file).replace(/\/\*[\s\S]*?\*\//g, '');
    // CSS: any hex at all. Components and PHP: a quoted hex colour.
    const hit = file.endsWith('.css') ? text.match(/#[0-9a-f]{3,8}\b/i) : text.match(/['"`]#[0-9a-f]{3}(?:[0-9a-f]{3})?['"`]/i);
    if (hit) fail('hex', `${file}: ${hit[0]}`);
  }
});

check('banned looks: no gradients, blur, glass, italics or rounded-glow shadows', () => {
  for (const file of sourceFiles.filter((f) => f.endsWith('.css'))) {
    const css = read(file);
    for (const [pattern, what] of [
      [/gradient\(/, 'gradient'],
      [/backdrop-filter|filter:\s*blur/, 'blur or glass'],
      [/font-style:\s*italic/, 'italic'],
      [/text-shadow/, 'text shadow'],
    ]) {
      if (pattern.test(css)) fail('looks', `${file}: ${what}`);
    }
    // Shadows must be hard: no blur radius
    for (const [, value] of css.matchAll(/box-shadow:\s*([^;]+);/g)) {
      for (const layer of value.split(/,(?![^(]*\))/)) {
        const lengths = layer.trim().split(/\s+/).filter((part) => /^-?[\d.]+(px|rem)?$|^var\(--lift/.test(part));
        if (lengths.length >= 3 && !/^0(px|rem)?$/.test(lengths[2])) fail('looks', `${file}: blurred shadow "${layer.trim()}"`);
      }
    }
    for (const [, value] of css.matchAll(/drop-shadow\(([^)]+)\)/g)) {
      if (value.trim().split(/\s+/).filter((p) => /^-?[\d.]/.test(p)).length >= 3 && !/\s0\s/.test(` ${value} `)) fail('looks', `${file}: blurred drop-shadow`);
    }
  }
});

check('pre-rendered home page holds the full text, so it reads without scripts', () => {
  const text = visibleText(doms['index.html']);
  const faq = JSON.parse(read('src/data/faq.json'));
  const site = JSON.parse(read('src/data/site.json'));
  const plans = JSON.parse(read('src/data/plans.json'));
  const expected = [
    'See who owns each record and everything it touches.',
    'Register the entities',
    'Trace a connection',
    'Built for teams like yours',
    'Know who changed what, and when',
    'Why connected knowledge matters',
    'Reduce information fragmentation',
    'Understand business dependencies',
    'Support informed decisions',
    'Straight answers',
    'Send us a message',
    'Sample data, not a real organization',
    site.founder,
    site.foundedLabel,
    ...site.offices.flatMap((o) => [o.legalName, o.street, o.phone]),
    ...plans.plans.flatMap((p) => [p.name, p.price].filter(Boolean)),
    ...faq.flatMap((f) => [f.question, f.answer]),
  ];
  for (const phrase of expected) if (!text.includes(phrase)) fail('no-js text', `missing "${phrase}"`);
  if (doms['index.html'].window.document.querySelectorAll('.atlas__list tbody tr').length !== 27) fail('no-js text', 'atlas list rows');
  // The product page is pre-rendered in full too
  const product = visibleText(doms['product.html']);
  for (const phrase of ['Qelvian Nexus X.1', 'Interactive Application Preview', 'Core Product Modules', 'System & Technical Architecture', 'What Nexus X.1 does not do', 'Governance & Enterprise Readiness', 'Enterprise Operational Use Cases', 'Launch or explore with your own records']) {
    if (!product.includes(phrase)) fail('no-js text', `product page missing "${phrase}"`);
  }
});

check('the newsletter field appears exactly once on every page', () => {
  for (const [page, dom] of Object.entries(doms)) {
    const count = dom.window.document.querySelectorAll(`form[action="${services.forms.newsletter}"]`).length;
    if (count !== 1) fail('newsletter', `${page} has ${count}`);
  }
});

check('testimonials are absent while the file has no approved entries', () => {
  const approved = JSON.parse(read('src/data/testimonials.json')).filter((t) => t.approved === true);
  const present = doms['index.html'].window.document.querySelector('#testimonials, a[href$="#testimonials"]');
  if (!approved.length && present) fail('testimonials', 'section or nav item rendered with no approved quotes');
});

check('no empty labels, placeholder tokens or blank contact lines', () => {
  for (const [page, dom] of Object.entries(doms)) {
    const doc = dom.window.document;
    for (const el of doc.querySelectorAll('label, .label, h1, h2, h3, h4, dt, dd, button, a, th, td, li')) {
      const name = el.textContent.trim() || el.getAttribute('aria-label') || '';
      if (!name && !el.closest('[aria-hidden="true"]')) fail('empty', `${page}: empty <${el.tagName.toLowerCase()} class="${el.className}">`);
    }
    if (/%%[A-Z_]+%%|undefined|\bnull\b|NaN|TODO|TBD/.test(visibleText(dom))) fail('empty', `${page}: placeholder text`);
    if (doc.querySelector('a[href="mailto:"], a[href="tel:"]')) fail('empty', `${page}: empty mailto or tel link`);
  }
});

check('grammar: no "1 hops", "1 relationships" and the like', () => {
  for (const [page, dom] of Object.entries(doms)) {
    const hit = visibleText(dom).match(/\b1 (hops|relationships|entities|rows|connections|records)\b|\b([02-9]|\d{2,}) (hop|relationship|entity|row|connection|record)\b(?![- ])/);
    if (hit) fail('grammar', `${page}: "${hit[0]}"`);
  }
});

check('every internal link and asset resolves', () => {
  const routes = { '/': 'index.html', '/product': 'product.html', '/privacy': 'privacy.html', '/terms': 'terms.html' };
  for (const [page, dom] of Object.entries(doms)) {
    const doc = dom.window.document;
    const ids = (file) => new Set([...doms[file].window.document.querySelectorAll('[id]')].map((el) => el.id));
    for (const el of doc.querySelectorAll('[href], [src]')) {
      const ref = el.getAttribute('href') ?? el.getAttribute('src');
      if (/^(https?:|mailto:|tel:)/.test(ref)) {
        // The only outside links allowed: Google Maps inside the office maps, as the owner asked,
        // the forms' Formspree addresses, and the policies the Privacy Policy cites for its providers
        const mapLink = ref.startsWith('https://www.google.com/maps') && el.closest('.office-map');
        const workspace = ref === 'https://central.qelvian.net' && page === 'product.html';
        const policies = ['https://policies.google.com/privacy', 'https://policies.google.com/terms', 'https://formspree.io/legal/privacy-policy', 'https://www.chatwoot.com/privacy-policy'];
        const policy = policies.includes(ref) && page === 'privacy.html';
        if (ref.startsWith('http') && !ref.startsWith('https://qelvian.net') && !mapLink && !policy && !workspace) fail('links', `${page}: third-party ${ref}`);
        continue;
      }
      const [pathPart, hash] = ref.split('#');
      const target = pathPart === '' ? page : routes[pathPart.split('?')[0]];
      if (target) {
        if (hash && !ids(target).has(hash)) fail('links', `${page}: ${ref} has no #${hash}`);
        continue;
      }
      if (!existsSync(path.join(deploy, pathPart))) fail('links', `${page}: ${ref} not found in dist/`);
    }
  }
});

check('one h1 per page, headings in order, lang and landmarks set', () => {
  for (const [page, dom] of Object.entries(doms)) {
    const doc = dom.window.document;
    if (doc.querySelectorAll('h1').length !== 1) fail('headings', `${page}: ${doc.querySelectorAll('h1').length} h1`);
    let last = 0;
    for (const h of doc.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
      const level = Number(h.tagName[1]);
      if (level > last + 1) fail('headings', `${page}: h${level} after h${last} ("${h.textContent.trim().slice(0, 40)}")`);
      last = level;
    }
    if (doc.documentElement.lang !== 'en') fail('lang', page);
    for (const sel of ['header', 'main', 'footer', 'nav']) if (!doc.querySelector(sel)) fail('landmarks', `${page}: no <${sel}>`);
    for (const img of doc.querySelectorAll('img')) if (!img.hasAttribute('alt')) fail('alt', `${page}: img without alt`);
    for (const svg of doc.querySelectorAll('svg')) {
      const named = svg.getAttribute('aria-hidden') === 'true' || svg.getAttribute('role') === 'img' || svg.getAttribute('aria-label') || svg.closest('[aria-hidden="true"]');
      if (!named) fail('alt', `${page}: svg with no name and not hidden`);
    }
  }
});

check('titles, descriptions and canonical are unique per page', () => {
  const seen = new Set();
  for (const [page, dom] of Object.entries(doms)) {
    const doc = dom.window.document;
    const title = doc.title;
    const description = doc.querySelector('meta[name="description"]')?.content;
    if (!title || !description) fail('meta', `${page}: title or description missing`);
    if (seen.has(title)) fail('meta', `${page}: duplicate title`);
    seen.add(title);
    const indexable = !doc.querySelector('meta[name="robots"][content="noindex"]');
    if (indexable && !doc.querySelector('link[rel="canonical"]')) fail('meta', `${page}: no canonical`);
    if (!doc.querySelector('meta[property="og:image"]') || !doc.querySelector('meta[name="twitter:card"]')) fail('meta', `${page}: social tags`);
  }
});

check('FAQPage structured data matches the visible FAQ text exactly', () => {
  const doc = doms['index.html'].window.document;
  const blocks = [...doc.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent));
  const faqData = blocks.find((b) => b['@type'] === 'FAQPage');
  const visible = [...doc.querySelectorAll('#faq details')].map((d) => ({
    q: d.querySelector('summary').textContent.trim(),
    a: d.querySelector('p').textContent.trim(),
  }));
  const data = faqData.mainEntity.map((m) => ({ q: m.name, a: m.acceptedAnswer.text }));
  if (JSON.stringify(visible) !== JSON.stringify(data)) fail('faq data', 'structured data differs from the page');
  const org = blocks.find((b) => b['@type'] === 'Organization');
  if (org.founder.name !== 'Mathivanan Yathushan' || org.foundingDate !== '2024-07-12') fail('org data', 'founder or date wrong');
  if ('email' in org && !org.email) fail('org data', 'empty email');
});

check('dist folder holds nothing private', () => {
  for (const file of walk(deploy)) {
    const rel = path.relative(deploy, file).replace(/\\/g, '/');
    if (/(^|\/)(\.env|\.git|node_modules|tests?|docs|src|tools)(\/|$)|\.map$|config\.php$|store\//.test(rel)) fail('private', rel);
  }
});

console.log(failures.length ? `\n${failures.join('\n')}\n\n${failures.length} problem(s)` : `\nAll ${checks} output checks pass`);
process.exit(failures.length ? 1 : 0);
