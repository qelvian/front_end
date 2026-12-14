// Serves the built dist/ folder with PHP, using tools/router.php in place of .htaccess.
// A local private store in storage/local keeps form submissions away from the build.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = process.env.PORT ?? '4173';
const privateDir = path.resolve(root, process.env.QELVIAN_PRIVATE_DIR ?? 'storage/local');

mkdirSync(privateDir, { recursive: true });
const config = path.join(privateDir, 'config.php');
if (!existsSync(config)) {
  writeFileSync(
    config,
    "<?php\nreturn [\n  'notify_email' => '',\n  'from_email' => '',\n  'salt' => 'local-development-only',\n  'mail_mode' => 'log',\n];\n",
  );
}

const php = spawn('php', ['-S', `127.0.0.1:${port}`, '-t', path.join(root, 'dist'), path.join(root, 'tools', 'router.php')], {
  stdio: 'inherit',
  env: { ...process.env, QELVIAN_PRIVATE_DIR: privateDir },
});
console.log(`Serving dist/ at http://127.0.0.1:${port}`);
php.on('exit', (code) => process.exit(code ?? 0));
