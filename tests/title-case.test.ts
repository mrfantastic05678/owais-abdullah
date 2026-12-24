import assert from "node:assert/strict";
import { test } from "node:test";
import { titleCase } from "../lib/title-case";
import { workingLink } from "../lib/offline-links";
import { categorySlug } from "../lib/directory/category-slug";

test("titleCase capitalises every word and keeps existing capitals", () => {
  assert.equal(titleCase("Spec-driven developer."), "Spec-Driven Developer.");
  assert.equal(titleCase("What's included in the FTEs?"), "What's Included In The FTEs?");
  assert.equal(titleCase("Let’s write the spec"), "Let’s Write The Spec");
  assert.equal(titleCase("(optional) how to/when to"), "(Optional) How to/when To");
});

test("titleCase leaves commands, files and brand spellings alone", () => {
  assert.equal(titleCase("run n8n with next.config.ts and .env"), "Run n8n With next.config.ts And .env");
  assert.equal(titleCase("npm install on iOS"), "npm Install On iOS");
});

test("workingLink hides known dead addresses and keeps the rest", () => {
  assert.equal(workingLink("https://rentparlo.vercel.app"), undefined);
  assert.equal(workingLink("#"), undefined);
  assert.equal(workingLink("https://octively.com/"), "https://octively.com/");
});

test("categorySlug matches the directory's category addresses", () => {
  assert.equal(categorySlug("Home & Living"), "home-living");
  assert.equal(categorySlug("Fashion"), "fashion");
});
