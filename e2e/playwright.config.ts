import { defineConfig, devices } from "@playwright/test";

import { ACCESS_TOKEN, CONFIG_SERVER_URL } from "./tests/support/configServer.js";

const PAGE_PORT = 5174;
const isCi: boolean = process.env["CI"] !== undefined;

export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  // Every test starts its own config server on the one port the demo page connects to, so tests run one at a time.
  workers: 1,
  forbidOnly: isCi,
  reporter: isCi ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PAGE_PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run dev -- --port ${PAGE_PORT} --strictPort`,
    cwd: "../examples/web",
    url: `http://localhost:${PAGE_PORT}`,
    reuseExistingServer: !isCi,
    env: { VITE_CONFIG_SERVER_URL: CONFIG_SERVER_URL, HYDRA_UI_TOKEN: ACCESS_TOKEN },
  },
});
