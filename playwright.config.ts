import { defineConfig, devices } from '@playwright/test';

// Runs against the built dist/ folder through PHP, so the real form handlers answer.
// Build first: npm run build
const widths = [360, 390, 768, 1024, 1440];

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  fullyParallel: false,
  workers: 2,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4174',
    trace: 'off',
  },
  projects: widths.map((width) => ({
    name: `w${width}`,
    use: {
      ...devices['Desktop Chrome'],
      viewport: { width, height: width < 768 ? 800 : 900 },
      hasTouch: width < 768,
    },
  })),
  globalSetup: './tests/e2e/global-setup.ts',
  webServer: {
    command: 'node tools/serve.mjs',
    url: 'http://127.0.0.1:4174/',
    reuseExistingServer: false,
    stdout: 'ignore',
    stderr: 'ignore',
    env: { PORT: '4174', QELVIAN_PRIVATE_DIR: 'tests/.tmp/e2e-private' },
  },
});
