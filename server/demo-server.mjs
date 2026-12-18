// A tiny in-memory "shop" API for the dummy tests. No network access, no secrets, no real data.
import http from "node:http";

const port = Number(process.env.PORT ?? 3100);
// The discount only works when DEMO_ALL_GREEN=1. Without it the order total ignores the code, which is the
// deliberate "bug" that makes one regression test fail so there is a red run to look at.
const discountWorks = process.env.DEMO_ALL_GREEN === "1";

const stock = [
  { id: "widget", type: "hardware", available: 5, price: 100 },
  { id: "gadget", type: "hardware", available: 2, price: 50 },
  { id: "manual", type: "document", available: 20, price: 10 },
];
const orders = new Map();
let nextOrderId = 1;

function send(response, status, body) {
  response.writeHead(status, { "content-type": "application/json" });
  response.end(body === undefined ? undefined : JSON.stringify(body));
}

async function readJson(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return chunks.length === 0 ? {} : JSON.parse(Buffer.concat(chunks).toString());
}

http
  .createServer(async (request, response) => {
    const url = new URL(request.url, "http://localhost");
    const orderMatch = /^\/orders\/(\d+)$/.exec(url.pathname);

    if (request.method === "GET" && url.pathname === "/health") return send(response, 200, { status: "ok" });

    if (request.method === "GET" && url.pathname === "/stock") {
      const type = url.searchParams.get("type");
      return send(response, 200, { items: type ? stock.filter((item) => item.type === type) : stock });
    }

    if (request.method === "POST" && url.pathname === "/orders") {
      const { item: itemId, quantity = 1, discountCode } = await readJson(request);
      const item = stock.find((candidate) => candidate.id === itemId);
      if (!item) return send(response, 404, { error: "unknown item" });
      if (quantity > item.available) return send(response, 409, { error: "not enough stock" });
      const gross = item.price * quantity;
      const total = discountCode === "SAVE10" && discountWorks ? gross * 0.9 : gross;
      const order = { id: nextOrderId++, item: itemId, quantity, total, status: "created" };
      orders.set(order.id, order);
      return send(response, 201, order);
    }

    if (orderMatch && request.method === "GET") {
      const order = orders.get(Number(orderMatch[1]));
      return order ? send(response, 200, order) : send(response, 404, { error: "not found" });
    }

    if (orderMatch && request.method === "DELETE") {
      return orders.delete(Number(orderMatch[1])) ? send(response, 204) : send(response, 404, { error: "not found" });
    }

    send(response, 404, { error: "not found" });
  })
  .listen(port, "127.0.0.1", () => console.log(`demo server on ${port}`));
