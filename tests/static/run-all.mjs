// Runs every static check in turn and stops with a non-zero code if any fails.
import { spawnSync } from 'node:child_process';

const steps = [
  ['Contrast', 'tests/static/contrast.mjs'],
  ['HTML validation', 'tests/static/validate-html.mjs'],
  ['Output checks', 'tests/static/output.mjs'],
  ['Apache .htaccess', 'tests/static/apache.mjs'],
  ['FTP deploy', 'tests/deploy/ftp-deploy.test.mjs'],
];
const failed = [];
for (const [name, script] of steps) {
  console.log(`\n== ${name}`);
  const run = spawnSync(process.execPath, [script], { stdio: 'inherit' });
  if (run.status !== 0) failed.push(name);
}
console.log(failed.length ? `\nFailed: ${failed.join(', ')}` : '\nAll static checks pass');
process.exit(failed.length ? 1 : 0);
