import { expect, test } from "@playwright/test";

const regression = "@teamGamma.Regression";

test("every stock item has a price", { tag: [regression] }, async ({ request }) => {
  const { items } = await (await request.get("/stock")).json();
  for (const item of items) expect(item.price).toBeGreaterThan(0);
});

test("an order for an unknown item is refused", { tag: [regression] }, async ({ request }) => {
  const response = await request.post("/orders", { data: { item: "nothing", quantity: 1 } });
  expect(response.status()).toBe(404);
});
