import { expect, test } from "@playwright/test";

const regression = "@teamBeta.Regression";

test.describe("orders", () => {
  test("gets an order by its id", { tag: [regression, "@epic:DEMO-2", "@story:DEMO-21"] }, async ({ request }) => {
    const created = await (await request.post("/orders", { data: { item: "manual", quantity: 2 } })).json();
    const fetched = await request.get(`/orders/${created.id}`);
    expect(fetched.status()).toBe(200);
    expect((await fetched.json()).quantity).toBe(2);
  });

  test("cancels an order", { tag: [regression, "@epic:DEMO-2", "@story:DEMO-21"] }, async ({ request }) => {
    const created = await (await request.post("/orders", { data: { item: "manual", quantity: 1 } })).json();
    expect((await request.delete(`/orders/${created.id}`)).status()).toBe(204);
    expect((await request.get(`/orders/${created.id}`)).status()).toBe(404);
  });

  // Fails unless the workflow is started with "all green" ticked: the server ignores the discount code otherwise.
  test(
    "applies the discount code to the order total",
    { tag: [regression, "@epic:DEMO-2", "@story:DEMO-21"] },
    async ({ request }) => {
      const response = await request.post("/orders", { data: { item: "widget", quantity: 1, discountCode: "SAVE10" } });
      expect((await response.json()).total).toBe(90);
    },
  );

  test.skip("searches the orders by customer", { tag: [regression, "@epic:DEMO-2", "@story:DEMO-21"] }, async () => {});

  test.fixme("cancels several orders at once", { tag: [regression, "@backlog", "@epic:DEMO-2"] }, async () => {});
});
