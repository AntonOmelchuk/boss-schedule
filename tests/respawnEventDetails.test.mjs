import assert from "node:assert/strict";
import { test } from "node:test";

import { respawnCountdown, siegeDetails } from "../src/utils/respawnEventDetails.js";

test("countdown preserves the selected occurrence and clamps elapsed time", () => {
  assert.deepEqual(respawnCountdown(5000, 2000), { status: "upcoming", remaining: 3000 });
  assert.deepEqual(respawnCountdown(5000, 5000), { status: "elapsed", remaining: 0 });
  assert.deepEqual(respawnCountdown(5000, 6000), { status: "elapsed", remaining: 0 });
  for (const invalid of [null, NaN, Infinity, 0, 9e15]) {
    assert.deepEqual(respawnCountdown(invalid, 2000), { status: "unknown", remaining: null });
  }
});

test("siege lists are normalized, read-only and closed only for the current occurrence", () => {
  const occurrence = Date.parse("2027-01-03T18:00:00Z");
  const source = { alliance: ["A", "a", "B"], enemy: "C, D", registrationClosedFor: occurrence, updatedAt: 500 };
  const snapshot = structuredClone(source);
  assert.deepEqual(siegeDetails(source, occurrence), {
    alliance: ["A", "B"], enemy: ["C", "D"], registrationClosed: true, updatedAt: 500,
  });
  assert.equal(siegeDetails(source, occurrence + 86400000).registrationClosed, false);
  assert.deepEqual(source, snapshot);
  assert.deepEqual(siegeDetails(undefined, occurrence), {
    alliance: [], enemy: [], registrationClosed: false, updatedAt: null,
  });
  assert.equal(siegeDetails({ updatedAt: Infinity }, occurrence).updatedAt, null);
});
