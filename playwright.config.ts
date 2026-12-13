import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  workers: 1,
  reporter:
    process.env.GITHUB_ACTIONS === "true" ? [["list"], ["github"]] : "list",
  use: {
    baseURL: "http://127.0.0.1:5181",
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
    },
  },
  webServer: {
    command: "node tests/static-server.ts",
    url: "http://127.0.0.1:5181/My-Universe-Picture/",
    reuseExistingServer: false,
  },
});
