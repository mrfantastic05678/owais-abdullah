import assert from "node:assert/strict";
import { test } from "node:test";
import { serializeJsonLd } from "@/lib/json-ld";
import { metaDescription, pageTitle } from "@/lib/seo";

test("structured data cannot close its own script tag", () => {
  const data = { name: "</script><script>alert(1)</script>" };
  const html = serializeJsonLd(data);
  assert.ok(!html.includes("<"));
  assert.deepEqual(JSON.parse(html), data);
});

test("page titles carry the brand once, and only when it fits", () => {
  assert.equal(pageTitle("Short title").absolute, "Short title | Owais Abdullah");
  const nearLimit = "x".repeat(60);
  assert.equal(pageTitle(nearLimit).absolute, nearLimit);
  assert.equal(pageTitle("y".repeat(90), "Fallback").absolute, "Fallback | Owais Abdullah");
  assert.equal(pageTitle("z".repeat(90)).absolute, "z".repeat(90));
});

test("descriptions are cut at a word and stay within the limit", () => {
  assert.equal(metaDescription("  Two   words "), "Two words");
  const cut = metaDescription("word ".repeat(60));
  assert.ok(cut.length <= 155);
  assert.ok(cut.endsWith("word…"));
});
