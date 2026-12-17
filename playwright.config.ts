import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  workers: 3,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4339', viewport: { width: 1366, height: 768 } },
  webServer: {
    command: 'npm run preview -- --port 4339 --host 127.0.0.1 --ignore-lock',
    port: 4339,
    reuseExistingServer: true,
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', testIgnore: '**/*.chromium.spec.ts', use: { browserName: 'firefox' } },
    { name: 'webkit', testIgnore: '**/*.chromium.spec.ts', use: { browserName: 'webkit', launchOptions: { executablePath: process.env.WEBKIT_PATH } } },
  ],
});
