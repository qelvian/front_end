// Runs tools/ftp-deploy.mjs against a local FTP server (ftp-srv) and checks that it uploads
// changed files only, never deletes, and never touches private data or config.
import FtpSrv from 'ftp-srv';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { deploy } from '../../tools/ftp-deploy.mjs';

const tmp = path.resolve('tests/.tmp/ftp');
const remote = path.join(tmp, 'remote');
const source = path.join(tmp, 'source');
const password = 'local-test-password';
const manifest = path.resolve('.deploy-manifest.127.0.0.1.json');
let failures = 0;
const check = (name, ok) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`);
  if (!ok) failures++;
};

rmSync(tmp, { recursive: true, force: true });
rmSync(manifest, { force: true });
mkdirSync(path.join(remote, 'public_html/api/private/store'), { recursive: true });
mkdirSync(path.join(remote, 'qelvian-private'), { recursive: true });
writeFileSync(path.join(remote, 'public_html/api/private/store/submissions.json'), 'KEEP-SUBMISSIONS');
writeFileSync(path.join(remote, 'public_html/api/private/config.php'), 'KEEP-CONFIG');
writeFileSync(path.join(remote, 'qelvian-private/config.php'), 'KEEP-OUTSIDE-CONFIG');
writeFileSync(path.join(remote, 'public_html/old-file.txt'), 'should stay');
cpSync('dist', source, { recursive: true });
// Things that must never be uploaded even if they end up in the folder
writeFileSync(path.join(source, 'config.php'), 'LOCAL-CONFIG');
writeFileSync(path.join(source, '.env'), 'SECRET=1');
mkdirSync(path.join(source, 'api/private/store'), { recursive: true });
writeFileSync(path.join(source, 'api/private/store/subscribers.json'), 'LOCAL-STORE');

const quiet = { child: () => quiet, trace() {}, debug() {}, info() {}, warn() {}, error() {}, fatal() {} };
const server = new FtpSrv({ url: 'ftp://127.0.0.1:2121', pasv_url: '127.0.0.1', pasv_min: 30000, pasv_max: 30100, log: quiet });
server.on('login', ({ username, password: given }, resolve, reject) =>
  username === 'deployer' && given === password ? resolve({ root: remote }) : reject(new Error('bad login')),
);
await server.listen();

const env = {
  FTP_HOST: '127.0.0.1',
  FTP_PORT: '2121',
  FTP_USER: 'deployer',
  FTP_PASSWORD: password,
  FTP_SECURE: 'false',
  REMOTE_ROOT: 'public_html',
  REMOTE_PRIVATE: 'qelvian-private',
};
const logs = [];
const log = (line) => logs.push(line);

try {
  const first = await deploy({ env, sourceDir: source, dry: false, log });
  const read = (p) => readFileSync(path.join(remote, p), 'utf8');
  check('first run uploads the site', first.includes('index.html') && first.includes('.htaccess'));
  check('pages arrive intact', read('public_html/index.html') === readFileSync(path.join(source, 'index.html'), 'utf8'));
  check('assets go up before pages', first.findIndex((f) => f.startsWith('assets/')) < first.indexOf('index.html'));
  check('the private store is untouched', read('public_html/api/private/store/submissions.json') === 'KEEP-SUBMISSIONS');
  check('the server config.php is untouched', read('public_html/api/private/config.php') === 'KEEP-CONFIG');
  check('the private folder config is untouched', read('qelvian-private/config.php') === 'KEEP-OUTSIDE-CONFIG');
  check('the private folder gets its deny-all guard', read('qelvian-private/.htaccess').includes('Require all denied'));
  check('the api/private guard is created', existsSync(path.join(remote, 'public_html/api/private/.htaccess')));
  check('no config.php, .env or store file is uploaded', !existsSync(path.join(remote, 'public_html/config.php')) && !existsSync(path.join(remote, 'public_html/.env')) && !existsSync(path.join(remote, 'public_html/api/private/store/subscribers.json')));
  check('nothing is deleted', read('public_html/old-file.txt') === 'should stay');

  const second = await deploy({ env, sourceDir: source, dry: false, log });
  check('a second run uploads nothing', second.length === 0);

  writeFileSync(path.join(source, 'robots.txt'), 'User-agent: *\nAllow: /\n# changed\n');
  const third = await deploy({ env, sourceDir: source, dry: false, log });
  check('only the changed file is uploaded', third.length === 1 && third[0] === 'robots.txt');

  rmSync(path.join(remote, 'public_html/terms.html'));
  const fourth = await deploy({ env, sourceDir: source, dry: false, log });
  check('a file missing on the server is uploaded again', fourth.length === 1 && fourth[0] === 'terms.html');

  check('the password never appears in the log', !logs.join('\n').includes(password));
} finally {
  await server.close();
  rmSync(manifest, { force: true });
}

console.log(failures ? `\n${failures} failed` : '\nFTP deploy checks pass');
process.exit(failures ? 1 : 0);
