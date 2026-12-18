import { expect, test } from "@playwright/test";

const regression = "@teamAlpha.Regression";

test.describe("stock", () => {
  test("lists the stock items", { tag: [regression, "@epic:DEMO-1", "@story:DEMO-11"] }, async ({ request }) => {
    const response = await request.get("/stock");
    expect(response.ok()).toBe(true);
    expect((await response.json()).items.length).toBeGreaterThan(0);
  });

  test("filters the stock by type", { tag: [regression, "@epic:DEMO-1", "@story:DEMO-11"] }, async ({ request }) => {
    const response = await request.get("/stock", { params: { type: "document" } });
    const { items } = await response.json();
    expect(items.every((item: { type: string }) => item.type === "document")).toBe(true);
  });

  test("creates an order for an item in stock", { tag: [regression, "@epic:DEMO-1", "@story:DEMO-12"] }, async ({ request }) => {
    const response = await request.post("/orders", { data: { item: "widget", quantity: 1 } });
    expect(response.status()).toBe(201);
    expect((await response.json()).status).toBe("created");
  });

  test(
    "refuses an order above the available stock",
    { tag: [regression, "@epic:DEMO-1", "@story:DEMO-12"] },
    async ({ request }, testInfo) => {
      // Fails on the first attempt only (in CI), so it reports as flaky once retries are on.
      if (process.env.CI && testInfo.retry === 0) throw new Error("Simulated intermittent failure");
      const response = await request.post("/orders", { data: { item: "gadget", quantity: 99 } });
      expect(response.status()).toBe(409);
    },
  );

  // Placeholders: scenarios that are not automated yet. They also carry the team's regression tag, because a team's
  // report only contains the tests its run selects. Playwright reports them as skipped; the dashboard reads the tag.
  test.fixme("exports the stock levels", { tag: [regression, "@planned", "@epic:DEMO-1", "@story:DEMO-11"] }, async () => {});
  test.fixme("reserves stock for a bundle of items", { tag: [regression, "@in-progress", "@epic:DEMO-1", "@story:DEMO-12"] }, async () => {});
});
