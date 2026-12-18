import { defineConfig, type ReporterDescription } from "@playwright/test";

const isCI = Boolean(process.env.CI);
const port = process.env.PORT ?? "3100";

function reporters(): ReporterDescription[] {
  const configured: ReporterDescription[] = [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
  ];
  if (isCI && process.env.PW_BLOB === "1") {
    // Sharded run: each shard writes a blob; publish-report.yml merges them into the HTML and JSON reports.
    configured.push(["blob", { outputDir: "blob-report" }]);
  } else if (isCI) {
    configured.push(["json", { outputFile: "test-results-json/results.json" }]);
  }
  return configured;
}

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: 2,
  reporter: reporters(),
  use: {
    baseURL: `http://127.0.0.1:${port}`,
  },
  webServer: {
    command: "node server/demo-server.mjs",
    url: `http://127.0.0.1:${port}/health`,
    reuseExistingServer: !isCI,
    timeout: 20_000,
  },
});
