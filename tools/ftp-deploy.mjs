// Uploads dist/ to the cPanel host over FTP. Only changed files are sent, nothing is ever
// deleted, and the private store, the server's config.php and any .env file are never touched.
//
//   node tools/ftp-deploy.mjs            upload
//   node tools/ftp-deploy.mjs --dry-run  list what would be uploaded
import { Client } from 'basic-ftp';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const envFile = args.find((a) => a.startsWith('--env='))?.slice(6) ?? path.join(root, '.deploy.env');
const source = args.find((a) => a.startsWith('--source='))?.slice(9) ?? path.join(root, 'deploy');

// Paths on the server that deploy must never overwrite or delete.
const PROTECTED = [/^api\/private\/(?!\.htaccess$)/, /(^|\/)config\.php$/, /(^|\/)\.env/, /(^|\/)store\//, /\.log$/];

export function isProtected(remotePath) {
  return PROTECTED.some((rule) => rule.test(remotePath));
}

function loadEnv(file) {
  if (!existsSync(file)) throw new Error(`Missing ${path.basename(file)}. Copy .deploy.env.example and fill it in.`);
  const env = {};
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
  const missing = ['FTP_HOST', 'FTP_USER', 'FTP_PASSWORD', 'REMOTE_ROOT'].filter((k) => !env[k]);
  if (missing.length) throw new Error(`Fill in ${missing.join(', ')} in ${path.basename(file)}.`);
  return env;
}

function localFiles(dir) {
  const out = [];
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const full = path.join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else out.push(path.relative(dir, full).replace(/\\/g, '/'));
    }
  };
  walk(dir);
  return out;
}

const sha = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');

// Assets first and pages last, so a new page never points at a file that is not there yet.
const order = (p) => (p.startsWith('assets/') || p.startsWith('fonts/') ? 0 : p.endsWith('.html') || p === '.htaccess' ? 2 : 1);

async function withRetries(label, task, client, connect) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await task();
    } catch (error) {
      if (attempt >= 3) throw new Error(`${label} failed after 3 attempts: ${error.message}`);
      console.log(`  retry ${attempt} for ${label}: ${error.message}`);
      client.close();
      await new Promise((r) => setTimeout(r, 1000 * attempt));
      await connect();
    }
  }
}

async function remoteSizes(client, dir) {
  try {
    return new Map((await client.list(dir)).filter((f) => f.isFile).map((f) => [f.name, f.size]));
  } catch {
    return new Map();
  }
}

export async function deploy({ env, sourceDir = source, dry = dryRun, log = console.log } = {}) {
  const host = env.FTP_HOST;
  const remoteRoot = env.REMOTE_ROOT.replace(/\/+$/, '');
  const manifestFile = path.join(root, `.deploy-manifest.${host.replace(/[^\w.-]/g, '_')}.json`);
  const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, 'utf8')) : {};

  const files = localFiles(sourceDir)
    .filter((p) => !isProtected(p))
    .sort((a, b) => order(a) - order(b) || a.localeCompare(b));

  const client = new Client(30_000);
  let home = '/';
  // ensureDir moves the working folder, so every step starts again from the login folder.
  const connect = async () => {
    await client.access({
      host,
      port: Number(env.FTP_PORT || 21),
      user: env.FTP_USER,
      password: env.FTP_PASSWORD,
      secure: String(env.FTP_SECURE ?? 'true') === 'true',
      secureOptions: env.FTP_INSECURE_TLS === 'true' ? { rejectUnauthorized: false } : undefined,
    });
    home = await client.pwd();
  };

  log(`Connecting to ${host} as ${env.FTP_USER}${dry ? ' (dry run)' : ''}`);
  await connect();
  const uploaded = [];
  const sizesByDir = new Map();
  try {
    for (const rel of files) {
      const local = path.join(sourceDir, rel);
      const remote = `${remoteRoot}/${rel}`;
      const dir = path.posix.dirname(remote);
      if (!sizesByDir.has(dir)) sizesByDir.set(dir, await remoteSizes(client, dir));
      const remoteSize = sizesByDir.get(dir).get(path.posix.basename(remote));
      const hash = sha(local);
      const guard = rel === 'api/private/.htaccess';
      // The private folder's guard is only created, never replaced.
      if (guard && remoteSize !== undefined) continue;
      if (manifest[rel] === hash && remoteSize === statSync(local).size) continue;

      uploaded.push(rel);
      log(`  ${dry ? 'would upload' : 'upload'} ${rel}`);
      if (dry) continue;
      await withRetries(rel, async () => {
        await client.ensureDir(dir);
        await client.cd(home);
        await client.uploadFrom(local, remote);
      }, client, connect);
      manifest[rel] = hash;
      if (!dry) writeFileSync(manifestFile, JSON.stringify(manifest, null, 2));
    }

    if (env.REMOTE_PRIVATE && !dry) await preparePrivateFolder(client, home, env.REMOTE_PRIVATE.replace(/\/+$/, ''), log);
  } finally {
    client.close();
  }
  log(uploaded.length ? `${uploaded.length} file(s) ${dry ? 'to upload' : 'uploaded'}.` : 'Nothing changed.');
  return uploaded;
}

/** Creates the private folder outside the document root, with a starter config only if none exists. */
async function preparePrivateFolder(client, home, dir, log) {
  await client.ensureDir(dir);
  await client.cd(home);
  const names = new Set((await client.list(dir)).map((f) => f.name));
  if (!names.has('.htaccess')) {
    await client.uploadFrom(Readable.from(['# Private data. Never served.\nRequire all denied\n']), `${dir}/.htaccess`);
    log(`  created ${dir}/.htaccess`);
  }
  if (!names.has('config.php')) {
    await client.uploadFrom(path.join(root, 'server', 'config.example.php'), `${dir}/config.php`);
    log(`  created ${dir}/config.php from the example. Fill in notify_email and salt on the server.`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (!existsSync(source)) throw new Error('No dist/ folder. Run npm run build first.');
    await deploy({ env: loadEnv(envFile) });
  } catch (error) {
    console.error(`Deploy stopped: ${error.message}`);
    process.exit(1);
  }
}
