// After a deploy, asks the live site for things that must never be served and fails
// on any 200 answer with content. Also checks the https and www redirects.
//
//   node tools/check-exposure.mjs                        checks https://qelvian.net
//   node tools/check-exposure.mjs http://127.0.0.1:4173 --local   checks a local preview
import { readdirSync } from 'node:fs';

const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith('--')) ?? 'https://qelvian.net').replace(/\/$/, '');
const local = args.includes('--local');

const assets = (() => {
  try {
    return readdirSync('dist/assets').map((f) => `/assets/${f}.map`);
  } catch {
    return [];
  }
})();

const privatePaths = [
  '/api/private/config.php',
  '/api/private/store/submissions.json',
  '/api/private/store/subscribers.json',
  '/api/private/store/ratelimits.json',
  '/api/private/store/mail.log',
  '/api/private/store/outbox.log',
  '/api/private/',
  '/api/lib/bootstrap.php',
  '/api/templates/message.html',
  '/api/.htaccess',
  '/qelvian-private/config.php',
  '/qelvian-private/store/submissions.json',
  '/config.php',
  '/storage/',
  '/storage/local/config.php',
  '/.env',
  '/.deploy.env',
  '/.deploy.env.example',
  '/.htaccess',
  '/.git/',
  '/.git/config',
  '/.git/HEAD',
  '/tools/',
  '/tools/build.mjs',
  '/tools/ftp-deploy.mjs',
  '/node_modules/',
  '/node_modules/react/package.json',
  '/src/',
  '/src/data/site.json',
  '/server/config.example.php',
  '/tests/',
  '/docs/',
  '/package.json',
  '/package-lock.json',
  '/.deploy-manifest.json',
  ...assets,
];

let failed = 0;
const report = (ok, line) => {
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${line}`);
};

for (const p of privatePaths) {
  try {
    const res = await fetch(base + p, { redirect: 'manual' });
    const body = await res.text();
    // The styled 404 page is fine; a 200 with anything in it is not.
    const exposed = res.status === 200 && body.trim().length > 0;
    report(!exposed, `${res.status} ${p}`);
  } catch (error) {
    report(false, `${p}: ${error.message}`);
  }
}

if (!local) {
  const host = new URL(base).host;
  const redirects = [
    [`http://${host}/`, `https://${host}/`],
    [`http://www.${host}/`, `https://${host}/`],
    [`https://www.${host}/`, `https://${host}/`],
  ];
  for (const [from, to] of redirects) {
    try {
      const res = await fetch(from, { redirect: 'manual' });
      const location = res.headers.get('location');
      report([301, 308].includes(res.status) && location === to, `${from} -> ${res.status} ${location ?? ''}`);
    } catch (error) {
      report(false, `${from}: ${error.message}`);
    }
  }
  const page = await fetch(`${base}/no-such-page`);
  report(page.status === 404, `unknown page answers ${page.status}`);
}

console.log(failed ? `\n${failed} problem(s): fix before going live` : `\nNothing private is exposed at ${base}`);
process.exit(failed ? 1 : 0);
