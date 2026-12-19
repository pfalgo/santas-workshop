import { defineConfig, devices } from '@playwright/test';

// Reduced motion makes the search take under a second, so tests stay fast.
export default defineConfig({
  testDir: './e2e',
  testIgnore: ['**/clips/**'],
  timeout: 30_000,
  use: {
    baseURL: 'http://localhost:8788',
    ...devices['Pixel 7'],
    contextOptions: { reducedMotion: 'reduce' },
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:8788',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
