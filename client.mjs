import { createClient } from "@littleflag/sdk/server";

const secretKey = process.env.LITTLEFLAG_SECRET_KEY;
if (!secretKey?.startsWith("sk_test_")) throw new Error("Use a test project.");
export const client = createClient({ secretKey });
