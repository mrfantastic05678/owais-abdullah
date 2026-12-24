import assert from "node:assert/strict";
import { test } from "node:test";
import { toPublicHttpUrl } from "@/lib/safe-url";

test("accepts normal public web addresses", () => {
  assert.equal(toPublicHttpUrl("https://khaadi.com/sale"), "https://khaadi.com/sale");
});

test("rejects script links, private hosts and junk", () => {
  for (const value of [
    "javascript:alert(1)",
    "data:text/html,hi",
    "ftp://example.com",
    "http://localhost:3000",
    "http://127.0.0.1",
    "http://192.168.1.1",
    "http://[::1]/",
    "https://user:pass@example.com",
    "not a url",
    "",
    null,
    `https://example.com/${"a".repeat(600)}`,
  ]) {
    assert.equal(toPublicHttpUrl(value), null, String(value).slice(0, 60));
  }
});
