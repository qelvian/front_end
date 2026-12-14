import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

// A fresh private store for each run, with rate limits raised so many tests can post.
export default function globalSetup() {
  const dir = path.resolve('tests/.tmp/e2e-private');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    path.join(dir, 'config.php'),
    `<?php return ['salt' => 'e2e', 'mail_mode' => 'log', 'notify_email' => 'owner@example.test',
      'rate_limit' => ['contact' => [1000, 600], 'newsletter' => [1000, 600], 'unsubscribe' => [1000, 600]]];`,
  );
}
