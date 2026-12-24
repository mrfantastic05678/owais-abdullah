import assert from "node:assert/strict";
import { test } from "node:test";
import seedData from "@/data/seed_stores.json";
import { isValidEditToken } from "@/lib/directory/edit-token";
import { publicStoreColumns } from "@/lib/directory/public-store";
import { getFeaturedStores, getStoreBySlug, getStoreForOwner } from "@/lib/directory/queries";

const PRIVATE_FIELD = /owner|token|email|whatsapp|notes|pain|outreach|shopmate/i;

test("no private field is in the public column list or the committed seed file", () => {
  assert.deepEqual(Object.keys(publicStoreColumns).filter((key) => PRIVATE_FIELD.test(key)), []);
  const seedKeys = new Set(seedData.stores.flatMap((store) => Object.keys(store)));
  assert.deepEqual([...seedKeys].filter((key) => PRIVATE_FIELD.test(key)), []);
});

test("stores returned to pages hold no private field", async () => {
  const [store] = await getFeaturedStores(1);
  assert.ok(store, "expected at least one featured store");
  assert.deepEqual(Object.keys(store).filter((key) => PRIVATE_FIELD.test(key)), []);
  assert.equal((await getStoreBySlug(store.slug.toUpperCase()))?.slug, store.slug);
  assert.equal(await getStoreForOwner(store.slug, `${store.slug}-token-2026`), null);
});

test("an edit link works only with its own random token", () => {
  assert.equal(isValidEditToken("khaadi", "s3cret-random", "s3cret-random"), true);
  assert.equal(isValidEditToken("khaadi", "s3cret-random", "wrong"), false);
  assert.equal(isValidEditToken("khaadi", null, ""), false);
  assert.equal(isValidEditToken("khaadi", "khaadi-token-2026", "khaadi-token-2026"), false);
});
