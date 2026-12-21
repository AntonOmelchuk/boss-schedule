import assert from "node:assert/strict";
import { test } from "node:test";

import { eventGroups } from "../src/utils/allianceDirectory.js";
import { hallLocation, holdingChanges, MAX_LOCATION_LENGTH } from "../src/utils/clanHall.js";

test("a hall can be identified by type or category and only exposes a plain location", () => {
  const hall = { type: "ch", event: "CH: Fort", location: "  Town → gate  " };
  assert.equal(eventGroups({ fort: hall }).ch[0].label, "Fort");
  assert.equal(hallLocation(hall), "Town → gate");
  assert.equal(hallLocation({ category: "ch", location: 1 }), "");
  assert.equal(hallLocation({ type: "ch", location: "x".repeat(500) }).length, MAX_LOCATION_LENGTH);
  assert.equal(hallLocation({ category: "siege", location: "Route" }), "");
});

test("location-only edits and clears do not rewrite ownership, relation or timers", () => {
  const hall = { category: "ch", day: 2, time: "19:00", owner: "Ally", relation: "alliance" };
  assert.deepEqual(holdingChanges(hall, "Ally", "alliance", " Gate "), { location: "Gate" });
  assert.deepEqual(holdingChanges({ ...hall, location: "Gate" }, "Ally", "alliance", "  "), { location: null });
  assert.deepEqual(holdingChanges({ ...hall, category: "siege" }, "Ally", "alliance", "Gate"), {});
  assert.deepEqual(holdingChanges(hall, "New", "neutral", ""), { owner: "New", relation: "neutral" });
});
