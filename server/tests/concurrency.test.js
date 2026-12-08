import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

/**
 * Regression tests for Defect 3 in the AI draft: the click counter was read
 * into JavaScript, incremented and written back, so simultaneous visits
 * overwrite one another.
 *
 * The two tests below isolate the two halves of the claim:
 *   1. the strategy itself loses updates, even against a store that never
 *      interleaves the inside of a single operation;
 *   2. the shipped controller sends one update operator instead.
 */

/** A store whose individual operations are indivisible, but which awaits. */
function serialStore(initial = 0) {
  let value = initial;
  const tick = () => new Promise((r) => setTimeout(r, 1));
  return {
    get value() { return value; },
    async read() { await tick(); return value; },
    async write(v) { await tick(); value = v; },
    /** What $inc does: the delta is applied by the store, not by the caller. */
    async applyDelta(d) { await tick(); value += d; return value; },
  };
}

test("read-modify-write loses updates under concurrency", async () => {
  const store = serialStore(0);
  const draftIncrement = async () => {
    const current = await store.read();   // another visit can land here
    await store.write(current + 1);       // and is then overwritten
  };
  await Promise.all(Array.from({ length: 50 }, draftIncrement));
  assert.ok(store.value < 50, `expected lost updates, got ${store.value}`);
});

test("a single delta operation records every visit", async () => {
  const store = serialStore(0);
  await Promise.all(Array.from({ length: 50 }, () => store.applyDelta(1)));
  assert.equal(store.value, 50);
});

test("the redirect controller increments with $inc, not find-then-save", async () => {
  const src = await readFile(new URL("../controllers/redirectController.js", import.meta.url), "utf8");
  assert.match(src, /findOneAndUpdate/, "must select and update in one operation");
  assert.match(src, /\$inc:\s*\{\s*clicks:\s*1\s*\}/, "must increment with $inc");
  assert.doesNotMatch(src, /\.save\(\)/, "must not write the counter back from JavaScript");
  assert.doesNotMatch(src, /clicks\s*=\s*.*clicks\s*\+\s*1/, "must not compute the new count in JavaScript");
});

test("expiry is enforced in the query, not by comparing mixed types", async () => {
  const src = await readFile(new URL("../controllers/redirectController.js", import.meta.url), "utf8");
  // Defect 4: the draft compared a Date field against Date.now() (a number),
  // so an ISO-string expiry never matched and expired links kept redirecting.
  assert.match(src, /expiresAt: \{ \$gt: now \}/, "expiry must be part of the selection filter");
  assert.doesNotMatch(src, /Date\.now\(\)/, "must compare Date to Date, not Date to number");
});
