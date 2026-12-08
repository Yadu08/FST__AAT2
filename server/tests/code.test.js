import test from "node:test";
import assert from "node:assert/strict";
import { generateCode, generateUniqueCode, validateAlias, RESERVED, DEFAULT_LENGTH } from "../utils/code.js";

// Regression tests for Defect 2 in the AI draft: codes came from
// Math.random().toString(36) and nothing checked whether one already existed.

test("codes are a fixed length and use an unambiguous alphabet", () => {
  const codes = Array.from({ length: 2000 }, () => generateCode());
  assert.ok(codes.every((c) => c.length === DEFAULT_LENGTH));
  assert.ok(codes.every((c) => /^[23456789a-km-zA-HJ-NP-Z]+$/.test(c)), "no 0, O, I or l");
});

test("collision rate over 200k codes is far below the draft's", () => {
  const seen = new Set();
  let collisions = 0;
  for (let i = 0; i < 200000; i++) {
    const c = generateCode();
    if (seen.has(c)) collisions++;
    else seen.add(c);
  }
  assert.ok(collisions <= 2, `expected almost no collisions, saw ${collisions}`);
});

test("generateUniqueCode retries until the store has no match", async () => {
  const taken = new Set();
  let calls = 0;
  // Force the first two candidates to look taken.
  const FakeModel = {
    async exists({ code }) {
      calls++;
      if (calls <= 2) { taken.add(code); return { _id: "x" }; }
      return null;
    },
  };
  const code = await generateUniqueCode(FakeModel);
  assert.equal(calls, 3);
  assert.ok(!taken.has(code));
});

test("generateUniqueCode gives up rather than looping forever", async () => {
  const AlwaysTaken = { async exists() { return { _id: "x" }; } };
  await assert.rejects(() => generateUniqueCode(AlwaysTaken, { attempts: 3 }), /Could not allocate/);
});

test("aliases are validated and reserved words are refused", () => {
  assert.equal(validateAlias("  launch-2026 "), "launch-2026");
  assert.throws(() => validateAlias("ab"), /3-32/);
  assert.throws(() => validateAlias("has spaces"), /3-32/);
  assert.throws(() => validateAlias("drop/table"), /3-32/);
  for (const word of ["api", "Admin", "LOGIN"]) {
    assert.throws(() => validateAlias(word), /reserved/, `${word} must be reserved`);
  }
  assert.ok(RESERVED.has("api"));
});
