
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',

  // Generate HTML execution report
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }]
  ],

  // Test execution settings
  timeout: 30000,
  retries: 0,
  workers: 1,

  use: {
    browserName: 'chromium',
    channel: 'msedge',
    headless: true,

    // Capture screenshots only when tests fail
    screenshot: 'only-on-failure',

    // Capture trace when a test fails
    trace: 'retain-on-failure'
  }
});
