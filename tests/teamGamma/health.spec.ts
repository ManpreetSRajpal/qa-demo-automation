import { expect, test } from "@playwright/test";

const regression = "@teamGamma.Regression";

test("the service reports it is healthy", { tag: [regression] }, async ({ request }) => {
  const response = await request.get("/health");
  expect((await response.json()).status).toBe("ok");
});

test("an unknown path returns 404", { tag: [regression] }, async ({ request }) => {
  expect((await request.get("/does-not-exist")).status()).toBe(404);
});
