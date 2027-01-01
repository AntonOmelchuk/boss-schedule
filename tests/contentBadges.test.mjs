import assert from "node:assert/strict";
import test from "node:test";

import { displayedCastleIds, siegeBadgeSnapshot, unreadCastleIds } from "../src/utils/siegeBadge.js";
import { acknowledgeCastle, badgeForNav, badgeKindForLocation, readSeenBadges, reconcileBadge } from "../src/utils/contentBadges.js";
import { getHoldings } from "../src/utils/holdingStats.js";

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
    epic: null, media: null, marketplace: null, siege: null,
  });
  assert.equal(readSeenBadges({ getItem: () => '{ "epic": 10 }' }).epic, 10);
});

test("siege badges count new unique clans, not list refreshes, moves or removals", () => {
  const ts = 2000;
  const original = siegeBadgeSnapshot([{ id: "Aden", ts, participants: {
    alliance: [" Iron Gates ", "IRON GATES"], enemy: ["Enemy"],
  }}], 1000);
  const initial = reconcileBadge("siege", null, original, false);
  assert.equal(initial.count, 0);
  const next = siegeBadgeSnapshot([{ id: "Aden", ts, participants: {
    alliance: ["Enemy", "New"], enemy: ["new"], updatedAt: 1500,
  }}], 1000);
  const result = reconcileBadge("siege", initial.seen, next, false);
  assert.equal(result.count, 1);
  assert.equal(reconcileBadge("siege", result.seen, original, false).count, 0);
  assert.equal(reconcileBadge("siege", result.seen, next, true).count, 1);
  assert.equal(reconcileBadge("siege", result.seen, next, false).count, 1);
});

test("siege occurrences and castles are independent; expired or changed dates reset silently", () => {
  const events = [{ id: "Aden", ts: 2000, participants: { alliance: ["A"] }},
    { id: "Giran", ts: 2000, participants: { alliance: ["A"] }},
    { id: "Epic", ts: 2000, participants: null }];
  const baseline = reconcileBadge("siege", null, siegeBadgeSnapshot(events, 1000), false).seen;
  const changed = events.map((event) => event.participants
    ? { ...event, participants: { alliance: ["A", "B"] } } : event);
  assert.equal(reconcileBadge("siege", baseline, siegeBadgeSnapshot(changed, 1000), false).count, 2);
  changed[0].ts = 3000;
  assert.equal(reconcileBadge("siege", baseline, siegeBadgeSnapshot(changed, 1000), false).count, 1);
  assert.equal(reconcileBadge("siege", baseline, siegeBadgeSnapshot(changed, 2500), false).count, 0);
  assert.deepEqual(siegeBadgeSnapshot(events, 2000), {});
});

test("siege navigation totals and persisted baselines preserve existing badge kinds", () => {
  const counts = { epic: 2, siege: 3, media: 4 };
  assert.equal(badgeForNav("statistics", counts), 5);
  assert.equal(badgeForNav("statistics_castles", counts), 3);
  assert.equal(badgeForNav("castles", counts), 3);
  assert.equal(badgeForNav("statistics_epic", counts), 2);
  assert.equal(badgeKindForLocation("/statistics", "#castles"), null);
  assert.equal(badgeKindForLocation("/statistics", "#clan-halls"), null);
  const siege = { Aden: { ts: 2000, ids: ["a"] } };
  assert.deepEqual(readSeenBadges(undefined, JSON.stringify({ siege })).siege, siege);
  assert.equal(readSeenBadges(undefined, '{"siege":{"Aden":{"ts":"bad","ids":[]}}}').siege, null);
  assert.equal(reconcileBadge("siege", null, undefined, false), null);
});

test("opening the castles page leaves both castles unread; closing one list clears only that castle", () => {
  const baseline = { Aden: { ts: 2000, ids: ["a"] }, Giran: { ts: 2000, ids: ["b"] } };
  const snapshot = { Aden: { ts: 2000, ids: ["a", "new", "second"] },
    Giran: { ts: 2000, ids: ["b", "new"] } };
  const initial = reconcileBadge("siege", baseline, snapshot, true);
  assert.equal(initial.count, 3);
  assert.deepEqual(unreadCastleIds(initial.unread, "Aden", 2000), ["new", "second"]);
  assert.deepEqual(unreadCastleIds(initial.unread, "Giran", 2000), ["new"]);
  const lists = { alliance: [{ title: "A" }, { title: " NEW " }], enemy: [{ title: "New" }, { title: "Second" }] };
  const acknowledged = acknowledgeCastle(initial.seen, snapshot, {
    id: "Aden", ts: 2000, ids: displayedCastleIds(lists),
  }, 1000);
  assert.equal(acknowledged.count, 1);
  assert.deepEqual(acknowledged.unread, { Giran: { ts: 2000, ids: ["new"] } });
  assert.deepEqual(acknowledged.seen.Giran, baseline.Giran);
  assert.deepEqual(readSeenBadges(undefined, JSON.stringify({ siege: acknowledged.seen })).siege, acknowledged.seen);
});

test("late arrivals, unopened castles and a changed occurrence cannot be accidentally acknowledged", () => {
  const baseline = { Aden: { ts: 2000, ids: ["a"] } };
  const snapshot = { Aden: { ts: 2000, ids: ["a", "new", "late"] } };
  const viewed = { id: "Aden", ts: 2000, ids: ["a", "new"] };
  const result = acknowledgeCastle(baseline, snapshot, viewed, 1000);
  assert.deepEqual(result.unread.Aden.ids, ["late"]);
  assert.equal(reconcileBadge("siege", result.seen, snapshot, false).count, 1);
  assert.equal(acknowledgeCastle(baseline, snapshot, { ...viewed, id: "Giran" }, 1000), null);
  assert.equal(acknowledgeCastle(baseline, snapshot, { ...viewed, ts: 3000 }, 1000), null);
  assert.equal(acknowledgeCastle(baseline, snapshot, viewed, 2000), null);
  assert.deepEqual(unreadCastleIds(result.unread, "Aden", 3000), []);
  assert.deepEqual(unreadCastleIds(result.unread, "Unknown", undefined), []);
});

test("holding cards use the original Respawn event ID and exact occurrence, not the display name or DB key", () => {
  const ts = 2000;
  const raw = { event: "Siege: Aden", category: "siege", respawnTimestamp: ts / 1000,
    siegeParticipants: { alliance: ["Old", "New"] } };
  const { rows: [row] } = getHoldings({ databaseKey: raw }, {}, "siege", 1000);
  const snapshot = siegeBadgeSnapshot([{ id: raw.event, ts, participants: raw.siegeParticipants }], 1000);
  const result = reconcileBadge("siege", { [raw.event]: { ts, ids: ["old"] } }, snapshot, false);
  assert.equal(row.name, "Aden");
  assert.equal(row.key, "databaseKey");
  assert.deepEqual(unreadCastleIds(result.unread, row.badgeId, row.ts), ["new"]);
  assert.deepEqual(displayedCastleIds(row.participants), ["old", "new"]);
});
