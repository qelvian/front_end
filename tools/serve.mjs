// Serves the built dist/ folder with PHP's built-in server, using tools/router.php in place of .htaccess.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = process.env.PORT ?? '4173';

const php = spawn('php', ['-S', `127.0.0.1:${port}`, '-t', path.join(root, 'dist'), path.join(root, 'tools', 'router.php')], {
  stdio: 'inherit',
});
console.log(`Serving dist/ at http://127.0.0.1:${port}`);
php.on('exit', (code) => process.exit(code ?? 0));
