import assert from "node:assert/strict";
import { test } from "node:test";
import { hashPassword, verifyPassword } from "@/lib/admin-password";
import { createAdminToken, verifyAdminToken } from "@/lib/admin-token";
import { checkRateLimit } from "@/lib/rate-limit";

process.env.ADMIN_SESSION_SECRET = "test-only-signing-secret";
process.env.ADMIN_EMAIL = "admin@example.test";
process.env.ADMIN_PASSWORD = "first-test-password";

test("passwords are stored as salted hashes", async () => {
  const first = await hashPassword("a-long-password");
  assert.ok(!first.includes("a-long-password"));
  assert.notEqual(first, await hashPassword("a-long-password"));
  assert.equal(await verifyPassword("a-long-password", first), true);
  assert.equal(await verifyPassword("another-password", first), false);
});

test("a token works only for its purpose, unaltered and in time", async () => {
  const session = await createAdminToken("session", 60_000);
  assert.ok(await verifyAdminToken("session", session));
  assert.ok(!(await verifyAdminToken("reset", session)));
  assert.ok(!(await verifyAdminToken("session", `${session}x`)));
  assert.ok(!(await verifyAdminToken("session", "")));
  assert.ok(!(await verifyAdminToken("session", await createAdminToken("session", -1))));
});

test("changing the password signs everyone out", async () => {
  const session = await createAdminToken("session", 60_000);
  process.env.ADMIN_PASSWORD = "second-test-password";
  assert.ok(!(await verifyAdminToken("session", session)));
});

test("the rate limiter blocks after the limit and counts each caller alone", () => {
  assert.equal(checkRateLimit("a", 2), false);
  assert.equal(checkRateLimit("a", 2), false);
  assert.equal(checkRateLimit("a", 2), true);
  assert.equal(checkRateLimit("b", 2), false);
});
