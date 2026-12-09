import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end and accessibility tests. Starts the .NET API and the Angular dev server,
 * then runs every spec in ./e2e against Chromium.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4200',
    trace: 'off',
    ...devices['Desktop Chrome'],
    launchOptions: process.env['PW_CHROMIUM_PATH'] ? { executablePath: process.env['PW_CHROMIUM_PATH'] } : {},
  },
  webServer: [
    {
      command: 'dotnet run --project ../sales-ops-api/src/SalesOps.Api --launch-profile http',
      url: 'http://localhost:5080/health',
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      command: 'npm start',
      url: 'http://localhost:4200',
      reuseExistingServer: true,
      timeout: 120_000,
    },
  ],
});
