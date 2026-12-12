import { readFile } from "node:fs/promises";
import { client } from "./client.mjs";

const expect = JSON.parse(await readFile(".visit.json", "utf8"));
const visit = await client.sessions.get(expect.session);
if (!visit.check) {
  console.log("No reading yet. Session status:", visit.status);
  process.exitCode = 2;
} else {
  const result = await client.receipts.verify(visit.check.receiptJws, { expect });
  if (!result.ok) {
    console.error("Receipt verification failed:", result.error);
    process.exitCode = 1;
  } else {
    console.log("Verified decision:", result.receipt.decision);
    console.log("Check ID:", result.receipt.id);
    if (result.receipt.decision !== "inside") process.exitCode = 3;
  }
}
