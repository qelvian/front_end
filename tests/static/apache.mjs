// Serves dist/ with a real Apache 2.4 and the generated .htaccess, then checks routing,
// status codes, private paths, headers and the https and www redirects.
// Needs Apache with mod_rewrite, mod_headers and mod_php (for example XAMPP).
//   node tests/static/apache.mjs [path to httpd.exe]
import { spawn } from 'node:child_process';
import { request } from 'node:http';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const httpd = process.argv[2] ?? 'C:/xampp/apache/bin/httpd.exe';
if (!existsSync(httpd)) {
  console.log(`Apache not found at ${httpd}; skipping`);
  process.exit(0);
}
const apacheRoot = path.dirname(path.dirname(httpd)).replace(/\\/g, '/');
const phpDir = path.join(apacheRoot, '..', 'php').replace(/\\/g, '/');
const docRoot = path.resolve('dist').replace(/\\/g, '/');
const tmp = path.resolve('tests/.tmp/apache').replace(/\\/g, '/');
const privateDir = `${tmp}/private`;
const port = 8088;
const base = `http://127.0.0.1:${port}`;

rmSync(tmp, { recursive: true, force: true });
mkdirSync(privateDir, { recursive: true });
writeFileSync(`${privateDir}/config.php`, "<?php return ['salt' => 'apache-test', 'mail_mode' => 'log', 'notify_email' => 'owner@example.test'];");
const modules = ['access_compat', 'alias', 'authz_core', 'authz_host', 'dir', 'env', 'headers', 'log_config', 'mime', 'rewrite', 'setenvif'];
writeFileSync(
  `${tmp}/httpd.conf`,
  `ServerRoot "${apacheRoot}"
Listen 127.0.0.1:${port}
ServerName 127.0.0.1
${modules.map((m) => `LoadModule ${m}_module modules/mod_${m}.so`).join('\n')}
LoadFile "${phpDir}/php8ts.dll"
LoadModule php_module "${phpDir}/php8apache2_4.dll"
PHPIniDir "${phpDir}"
AddType application/x-httpd-php .php
TypesConfig conf/mime.types
PidFile "${tmp}/httpd.pid"
ErrorLog "${tmp}/error.log"
LogLevel warn
DocumentRoot "${docRoot}"
SetEnv QELVIAN_PRIVATE_DIR "${privateDir}"
<Directory "${docRoot}">
  AllowOverride All
  Require all granted
</Directory>
`,
);

const server = spawn(httpd, ['-f', `${tmp}/httpd.conf`], { stdio: 'ignore' });
let ready = false;
for (let i = 0; i < 50 && !ready; i++) {
  await new Promise((r) => setTimeout(r, 200));
  ready = await fetch(base, { headers: { 'X-Forwarded-Proto': 'https' } }).then(() => true, () => false);
}

let failed = 0;
const report = (ok, line) => {
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${line}`);
};
// As if behind TLS, so the https redirect does not fire
const viaTls = { 'X-Forwarded-Proto': 'https', Host: 'qelvian.net' };
// node:http rather than fetch, because fetch does not let a test choose the Host header.
function get(p, headers = viaTls, { method = 'GET', body } = {}) {
  return new Promise((resolve, reject) => {
    const req = request({ host: '127.0.0.1', port, path: p, method, headers }, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () =>
        resolve({
          status: res.statusCode,
          headers: { get: (name) => res.headers[name.toLowerCase()] ?? null },
          text: async () => data,
          json: async () => JSON.parse(data),
        }),
      );
    });
    req.on('error', reject);
    req.end(body ? String(body) : undefined);
  });
}

try {
  if (!ready) throw new Error(`Apache did not start: ${readFileSync(`${tmp}/error.log`, 'utf8')}`);

  for (const [p, h1] of [['/', 'See who owns'], ['/privacy', 'Privacy Policy'], ['/terms', 'Terms and Conditions'], ['/unsubscribe', 'Unsubscribe']]) {
    const res = await get(p);
    const body = await res.text();
    report(res.status === 200 && body.includes(h1), `${p} serves its pre-rendered page (${res.status})`);
  }

  for (const p of ['/no-such-page', '/privacy/extra', '/404.html', '/404']) {
    const res = await get(p);
    const body = await res.text();
    report(res.status === 404 && body.includes('This page has no connections.'), `${p} answers a real 404 with the styled page (${res.status})`);
  }

  for (const [from, to] of [['/privacy.html', '/privacy'], ['/index.html', '/']]) {
    const res = await get(from);
    report(res.status === 301 && new URL(res.headers.get('location'), base).pathname === to, `${from} redirects to ${to} (${res.status})`);
  }

  const http = await get('/privacy', { Host: 'qelvian.net' });
  report(http.status === 301 && http.headers.get('location') === 'https://qelvian.net/privacy', `plain http redirects to https (${http.headers.get('location')})`);
  const www = await get('/', { 'X-Forwarded-Proto': 'https', Host: 'www.qelvian.net' });
  report(www.status === 301 && www.headers.get('location') === 'https://qelvian.net/', `www redirects to qelvian.net (${www.headers.get('location')})`);

  const page = await get('/');
  for (const header of ['content-security-policy', 'strict-transport-security', 'x-content-type-options', 'x-frame-options', 'referrer-policy']) {
    report(Boolean(page.headers.get(header)), `header ${header}`);
  }
  report(page.headers.get('cache-control') === 'no-cache', 'pages are revalidated');
  const asset = readFileSync('dist/index.html', 'utf8').match(/\/assets\/[^"]+\.js/)[0];
  const assetRes = await get(asset);
  report(assetRes.status === 200 && /immutable/.test(assetRes.headers.get('cache-control') ?? ''), `hashed assets cache for a year (${asset})`);

  const blocked = [
    '/api/private/config.php', '/api/private/', '/api/private/.htaccess', '/api/lib/bootstrap.php', '/api/templates/message.html',
    '/api/.htaccess', '/.htaccess', '/.env', '/.git/config', '/tools/build.mjs', '/node_modules/x', '/storage/', '/src/main.tsx',
    '/site.json', '/data.jsonl', '/mail.log',
  ];
  for (const p of blocked) {
    const res = await get(p);
    const body = await res.text();
    report(res.status !== 200 && !body.includes('<?php'), `${p} is not served (${res.status})`);
  }

  const form = new URLSearchParams({ name: 'Apache Test', email: 'a@example.test', organization: 'Org', message: 'Testing under Apache.', consent: 'yes' });
  const post = await get('/api/contact.php', { ...viaTls, Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' }, { method: 'POST', body: form });
  const answer = await post.json().catch(() => ({}));
  report(post.status === 200 && answer.ok === true, `contact handler runs under Apache (${post.status})`);
  report(existsSync(`${privateDir}/store/submissions.json`), 'submission stored in the private folder');
  const other = await get('/api/other.php');
  report(other.status !== 200, `other PHP files in api are refused (${other.status})`);
} catch (error) {
  report(false, error.message);
} finally {
  server.kill();
}

console.log(failed ? `\n${failed} Apache check(s) failed` : '\nAll Apache checks pass');
process.exit(failed ? 1 : 0);
