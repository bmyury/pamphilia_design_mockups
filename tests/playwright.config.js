import { defineConfig } from "@playwright/test";

const BASE_URL = process.env.BASE_URL || "http://127.0.0.1:8766/";

export default defineConfig({
  testDir: ".",
  timeout: 30_000,
  fullyParallel: true,
  reporter: [["list"]],
  use: { baseURL: BASE_URL, viewport: { width: 1440, height: 900 } },
  webServer: process.env.BASE_URL ? undefined : {
    command: "python3 -m http.server 8766 --bind 127.0.0.1 --directory ..",
    url: "http://127.0.0.1:8766/index.html",
    reuseExistingServer: true,
    stdout: "ignore",
    stderr: "ignore",
  },
});
