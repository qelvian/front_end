// Production build: Vite client + server bundles, pre-render every route,
// then stage a clean dist/ folder that mirrors the server's document root.
import { build } from 'vite';
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, '.build');
const out = path.join(root, 'dist');
const quiet = { logLevel: 'warn' };

const escapeHtml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function main() {
  await rm(dist, { recursive: true, force: true });
  await rm(out, { recursive: true, force: true });

  await build({ root, ...quiet, build: { outDir: '.build/client', emptyOutDir: true } });
  await build({
    root,
    ...quiet,
    build: { ssr: 'src/entry-server.tsx', outDir: '.build/server', emptyOutDir: true, copyPublicDir: false },
  });

  const server = await import(pathToFileURL(path.join(dist, 'server', 'entry-server.js')).href);
  const template = await readFile(path.join(dist, 'client', 'index.html'), 'utf8');

  await cp(path.join(dist, 'client'), out, { recursive: true, filter: (src) => !src.endsWith('index.html') });

  for (const route of server.routes) {
    const appHtml = await server.render(route.path === '/404' ? '/404-not-found' : route.path);
    const html = template
      .replace('<!--app-head-->', headFor(route, server))
      .replace('<!--app-html-->', appHtml);
    await writeFile(path.join(out, route.file), html);
  }

  await writeMessageTemplate(template, server);
  await cp(path.join(root, 'server', 'api'), path.join(out, 'api'), {
    recursive: true,
    filter: (src) => !/[\\/]private[\\/].+/.test(path.relative(root, src)) || src.endsWith('.htaccess'),
  });

  await writeHtaccess(template);
  await writeSitemap(server);
  await writeFile(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${server.site.url}/sitemap.xml\n`);

  console.log(`Built ${server.routes.length} pages into dist/`);
}

function headFor(route, server) {
  const { site, faq } = server;
  const url = site.url + (route.path === '/' ? '/' : route.path);
  const image = `${site.url}/og-image.png`;
  const tags = [
    `<title>${escapeHtml(route.title)}</title>`,
    `<meta name="description" content="${escapeHtml(route.description)}" />`,
    route.noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${url}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Qelvian" />',
    `<meta property="og:title" content="${escapeHtml(route.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(route.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta property="og:image:alt" content="Qelvian wordmark beside cut-paper shapes joined by ribbons" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
  ];
  if (route.path === '/') {
    tags.push(jsonLd(organizationData(site)), jsonLd(websiteData(site)), jsonLd(faqData(faq)));
  }
  return tags.join('\n    ');
}

const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

function organizationData(site) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    url: site.url,
    logo: `${site.url}/apple-touch-icon.png`,
    foundingDate: site.foundedDate,
    founder: { '@type': 'Person', name: site.founder },
    subOrganization: site.offices.map((o) => ({
      '@type': 'Organization',
      name: o.legalName,
      telephone: o.phone,
      address: {
        '@type': 'PostalAddress',
        streetAddress: o.street,
        addressLocality: o.locality,
        ...(o.region && { addressRegion: o.region }),
        ...(o.postalCode && { postalCode: o.postalCode }),
        addressCountry: o.countryCode,
      },
    })),
  };
  if (site.email) data.email = site.email;
  return data;
}

function websiteData(site) {
  return { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: `${site.url}/` };
}

function faqData(faq) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

async function writeMessageTemplate(template, server) {
  // No scripts: the page is sent by PHP at a URL the client router does not know.
  const body = await server.renderMessageTemplate();
  const html = template
    .replace(/<script>document[^<]*<\/script>\s*/, '')
    .replace(/<script type="module"[^>]*><\/script>\s*/g, '')
    .replace(/<link rel="modulepreload"[^>]*>\s*/g, '')
    .replace(/<link rel="manifest"[^>]*>\s*/, '')
    .replace('<!--app-head-->', '<title>%%TITLE%% | Qelvian</title>\n    <meta name="robots" content="noindex" />')
    .replace('<!--app-html-->', body);
  await mkdir(path.join(out, 'api', 'templates'), { recursive: true });
  await writeFile(path.join(out, 'api', 'templates', 'message.html'), html);
}

async function writeHtaccess(template) {
  // The only inline script is the one-line no-js switch; its hash goes into the CSP.
  const inline = template.match(/<script>([^<]*)<\/script>/)[1];
  const hash = createHash('sha256').update(inline).digest('base64');
  const source = await readFile(path.join(root, 'server', 'htaccess.template'), 'utf8');
  await writeFile(path.join(out, '.htaccess'), source.replace('%%SCRIPT_HASH%%', `'sha256-${hash}'`));
}

async function writeSitemap(server) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = server.routes
    .filter((r) => !r.noindex)
    .map((r) => `  <url><loc>${server.site.url}${r.path === '/' ? '/' : r.path}</loc><lastmod>${today}</lastmod></url>`);
  await writeFile(
    path.join(out, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  );
}

// Fails the build if anything private slipped into the staged folder.
async function assertClean(dir) {
  const banned = /(^|[\\/])(\.git|\.env[^\\/]*|node_modules|tests?|docs|screenshots|storage|src|tools)([\\/]|$)|\.map$|config\.php$/;
  for (const entry of await readdir(dir, { recursive: true })) {
    if (banned.test(entry)) throw new Error(`Refusing to stage private file: ${entry}`);
  }
}

main()
  .then(() => assertClean(out))
  .then(() => rm(dist, { recursive: true, force: true }))
  .then(() => existsSync(out) && console.log('dist/ is clean and ready to upload.'))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
