import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3100";

// Runs against the production build. Member journeys need the local Supabase stack.
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  workers: 2,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: /(home|layout)\.spec\.mjs$/ },
  ],
  webServer: {
    command: "npm run build && npm start -- --hostname 127.0.0.1 --port 3100",
    url: baseURL,
    timeout: 240_000,
    reuseExistingServer: !process.env.CI,
  },
});
