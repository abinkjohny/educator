import { defineConfig, devices } from "@playwright/test";

// Not 3000, so a development server is never tested by mistake.
const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? "100%" : undefined,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
  webServer: {
    command: `bun run build && bun run start --port ${PORT}`,
    url: baseURL,
    timeout: 180_000,
    reuseExistingServer: !isCI,
  },
});
