import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const read = name => readFileSync(new URL(name, import.meta.url));
const page = read("index.html").toString();
const script = read("page.js");
const print = read("cast.svg");
const minute = 60_000;

export function theatre({ client, fence, now = Date.now } = {}) {
  const closes = now() + 120 * minute;
  const visits = new Map();
  const server = createServer(async (req, res) => {
    const host = `127.0.0.1:${server.address().port}`;
    const origin = `http://${host}`;
    const send = (status, type, body = "") => {
      res.writeHead(status, {
        "Content-Type": type,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
        "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src blob:; connect-src 'self'; frame-src https://littleflag.app; frame-ancestors 'none'; base-uri 'none'",
      });
      res.end(body);
    };
    const fail = code => send(code, "text/plain");
    const card = () => send(200, "image/svg+xml", print);
    if (req.headers.host !== host) return fail(403);
    try {
      if (req.method === "GET") {
        if (req.url === "/") return send(200, "text/html; charset=utf-8",
          page.replace("{{mode}}", client ? "test" : "offline"));
        if (req.url === "/page.js") return send(200, "text/javascript", script);
        if (client && req.url === "/widget.js") {
          return send(200, "text/javascript", readFileSync(new URL(import.meta.resolve("@littleflag/sdk/widget"))));
        }
        return fail(404);
      }
      if (req.method !== "POST" || req.headers.origin !== origin) return fail(403);
      if (now() >= closes) return fail(410);
      if (!client) {
        // Synthetic outcomes only. These routes do not exist in the SDK exercise.
        return ["/sample/inside", "/sample/staff"].includes(req.url) ? card() : fail(404);
      }

      if (req.url === "/start") {
        const reference = randomUUID();
        const session = await client.sessions.create({ fence, reference, embedOrigins: [origin] });
        if (now() >= closes) return fail(410);
        visits.set(reference, { session: session.id, fence, reference });
        setTimeout(() => visits.delete(reference), 10 * minute).unref();
        return send(200, "application/json", JSON.stringify({ reference, token: session.clientToken }));
      }
      if (req.url === "/claim") {
        const reference = req.headers["x-visit"];
        const expect = visits.get(reference);
        if (!expect) return fail(409);
        // Consume before awaiting the network. A failed attempt goes to staff.
        visits.delete(reference);
        const { check } = await client.sessions.get(expect.session);
        if (!check) return fail(409);
        const result = await client.receipts.verify(check.receiptJws, { expect });
        if (!result.ok || result.receipt.decision !== "inside") return fail(403);
        if (now() >= closes) return fail(410);
        return card();
      }
      return fail(404);
    } catch {
      // Upstream errors can contain credentials or session information.
      return fail(503);
    }
  });
  return server;
}

if (import.meta.main) {
  const [flag, fence, ...extra] = process.argv.slice(2);
  if (flag !== undefined && (flag !== "--test" || !fence?.startsWith("fen_") || extra.length)) {
    throw new Error("Run node theatre/server.mjs [--test fen_…]");
  }
  const options = flag ? { client: (await import("../client.mjs")).client, fence } : {};
  theatre(options).listen(41739, "127.0.0.1", () => {
    console.log(`Theatre demo (${flag ? "Little Flag test" : "offline"}) at http://127.0.0.1:41739/`);
  });
}
