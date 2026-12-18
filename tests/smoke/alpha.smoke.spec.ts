import { expect, test } from "@playwright/test";

// The smoke workflow runs "@<serviceName>.Smoke" for the service that was just deployed.
// service-beta has no smoke tests on purpose: its smoke run passes with no tests.
test("service-alpha is healthy", { tag: ["@service-alpha.Smoke"] }, async ({ request }) => {
  expect((await request.get("/health")).ok()).toBe(true);
});

test("service-alpha serves its stock list", { tag: ["@service-alpha.Smoke"] }, async ({ request }) => {
  const response = await request.get("/stock");
  expect(response.ok()).toBe(true);
});
