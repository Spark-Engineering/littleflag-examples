import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { theatre } from "./server.mjs";

async function open(t, options) {
  const server = theatre(options).listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const origin = `http://127.0.0.1:${server.address().port}`;
  const get = path => fetch(origin + path);
  const post = (path, reference = "", from = origin) => fetch(origin + path, {
    method: "POST", headers: { Origin: from, "X-Visit": reference },
  });
  return { get, post, origin };
}

function fixture(decision = "inside") {
  const sessions = new Map();
  return {
    sessions: {
      async create({ fence, reference, embedOrigins }) {
        assert.match(embedOrigins[0], /^http:\/\/127\.0\.0\.1:\d+$/);
        const id = "ses_" + sessions.size;
        sessions.set(id, { session: id, fence, reference });
        return { id, clientToken: "cs_test_" + id };
      },
      async get(id) { return { check: { receiptJws: id } }; },
    },
    receipts: {
      async verify(id, { expect }) {
        assert.deepEqual(expect, sessions.get(id));
        assert.equal(expect.fence, "fen_test");
        return { ok: true, receipt: { decision } };
      },
    },
  };
}

test("offline sample and staff handoff give the identical card, no SDK needed", async t => {
  const { get, post } = await open(t);
  assert.match(await (await get("/")).text(), /data-mode="offline"/);
  const card = await (await post("/sample/inside")).text();
  assert.match(card, /The Last Light/);
  assert.equal(await (await post("/sample/staff")).text(), card);
  assert.equal((await post("/start")).status, 404);
  assert.equal((await get("/widget.js")).status, 404);
  assert.equal((await post("/sample/outside")).status, 404);
});

test("per-tap sessions, no public file or simulation routes, only one concurrent claim", async t => {
  const { get, post } = await open(t, { client: fixture(), fence: "fen_test" });
  assert.match(await (await get("/")).text(), /data-mode="test"/);
  assert.match(await (await get("/widget.js")).text(), /mountCheck/);
  assert.equal((await get("/cast.svg")).status, 404);
  for (const route of ["/sample/inside", "/sample/staff"]) assert.equal((await post(route)).status, 404);
  assert.equal((await post("/start", "", "https://other.invalid")).status, 403);
  const first = await (await post("/start")).json();
  const second = await (await post("/start")).json();
  assert.deepEqual(Object.keys(first).sort(), ["reference", "token"]);
  assert.notEqual(first.reference, second.reference);
  assert.notEqual(first.token, second.token);
  assert.equal((await post("/claim", "inside")).status, 409);
  const responses = await Promise.all([post("/claim", first.reference), post("/claim", first.reference)]);
  assert.deepEqual(responses.map(r => r.status).sort(), [200, 409]);
  assert.match(await (await post("/claim", second.reference)).text(), /The Last Light/);
});

for (const scenario of ["outside", "inconclusive", "unsigned", "missing", "outage"]) {
  test(`${scenario} does not release the card or expose upstream details`, async t => {
    const client = fixture(scenario);
    if (scenario === "unsigned") client.receipts.verify = async () => ({ ok: false });
    if (scenario === "missing") client.sessions.get = async () => ({ check: null });
    if (scenario === "outage") client.sessions.get = async () => { throw new Error("sensitive"); };
    const { post } = await open(t, { client, fence: "fen_test" });
    const { reference } = await (await post("/start")).json();
    const result = await post("/claim", reference);
    assert.equal(result.status, scenario === "missing" ? 409 : scenario === "outage" ? 503 : 403);
    assert.equal(await result.text(), "");
  });
}

test("the offline handoff and simulated check both close with the show", async t => {
  let clock = 0;
  const { post } = await open(t, { now: () => clock });
  clock = 120 * 60_000;
  assert.equal((await post("/sample/staff")).status, 410);
  assert.equal((await post("/sample/inside")).status, 410);
});

test("the performance window also applies while verification is in flight", async t => {
  let clock = 0;
  const client = fixture();
  client.receipts.verify = async () => {
    clock = 120 * 60_000;
    return { ok: true, receipt: { decision: "inside" } };
  };
  const { post } = await open(t, { client, fence: "fen_test", now: () => clock });
  const { reference } = await (await post("/start")).json();
  assert.equal((await post("/claim", reference)).status, 410);
  assert.equal((await post("/start")).status, 410);
});
