import { randomUUID } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { client } from "./client.mjs";

const fence = process.argv[2];
if (!fence?.startsWith("fen_")) throw new Error("Run npm start -- fen_… with a fence ID.");
const reference = randomUUID();
const session = await client.sessions.create({ fence, reference });
await writeFile(".visit.json", JSON.stringify({ session: session.id, fence, reference }), {
  mode: 0o600,
});
console.log("Open this test link on your device. Keep the link private.");
console.log(session.url);
