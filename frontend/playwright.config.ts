import { defineConfig, devices } from "@playwright/test";

// Everything runs against tests/stub_provider.py: no provider quota is used.
export default defineConfig({
  testDir: "e2e",
  // PLAYWRIGHT_CHROMIUM points at an already-installed browser; otherwise Playwright's own is used.
  use: {
    baseURL: "http://localhost:8801",
    trace: "retain-on-failure",
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM || undefined },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    { command: "uv run uvicorn tests.stub_provider:app --port 8799", cwd: "../backend", port: 8799 },
    {
      // Serves the built site too, so tests run under the production security policy.
      command: "npm --prefix ../frontend run build && uv run uvicorn app.main:app --port 8801",
      cwd: "../backend",
      port: 8801,
      env: { PRICEMEND_BASE_URL: "http://127.0.0.1:8799", MCP_SERVER_URL: "http://127.0.0.1:8799/mcp", PRICEMEND_API_KEY: "", RATE_LIMIT_PER_MINUTE: "1000", STATIC_DIR: "../frontend/dist" },
    },
  ],
});
