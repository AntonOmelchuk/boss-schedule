import assert from "node:assert/strict";
import test from "node:test";

import { badgeForNav, badgeKindForLocation, readSeenBadges, reconcileBadge } from "../src/utils/contentBadges.js";

test("initial snapshot is seen; only newly created item IDs count", () => {
  const initial = reconcileBadge("marketplace", null, ["a", "b"], false);
  assert.deepEqual(initial, { seen: ["a", "b"], count: 0 });
  assert.deepEqual(reconcileBadge("marketplace", initial.seen, ["a", "b", "c", "c"], false),
    { seen: ["a", "b"], count: 1 });
  assert.deepEqual(reconcileBadge("marketplace", initial.seen, ["a", "b"], false),
    { seen: ["a", "b"], count: 0 });
});

test("opening the exact section clears its count; deleting unseen content removes count", () => {
  assert.deepEqual(reconcileBadge("media", ["a"], ["a", "b"], true), { seen: ["a", "b"], count: 0 });
  assert.deepEqual(reconcileBadge("media", ["a"], ["a"], false), { seen: ["a"], count: 0 });
  assert.equal(badgeKindForLocation("/statistics", "#points"), null);
  assert.equal(badgeKindForLocation("/statistics", "#epic"), "epic");
  assert.equal(badgeForNav("statistics", { epic: 3 }), 3);
  assert.equal(badgeForNav("statistics_epic", { epic: 3 }), 3);
});

test("epic counts use total farmed, including decreases and invalid snapshots", () => {
  assert.deepEqual(reconcileBadge("epic", null, 100, false), { seen: 100, count: 0 });
  assert.deepEqual(reconcileBadge("epic", 100, 103, false), { seen: 100, count: 3 });
  assert.deepEqual(reconcileBadge("epic", 100, 98, false), { seen: 98, count: 0 });
  assert.deepEqual(reconcileBadge("epic", 98, 99, false), { seen: 98, count: 1 });
  assert.equal(reconcileBadge("epic", 100, undefined, false), null);
});

test("malformed or unavailable local storage falls back to silent baseline", () => {
  assert.deepEqual(readSeenBadges({ getItem: () => "broken" }), {
    epic: null, media: null, marketplace: null,
  });
  assert.equal(readSeenBadges({ getItem: () => '{ "epic": 10 }' }).epic, 10);
});
