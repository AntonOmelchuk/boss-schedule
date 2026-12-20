import assert from "node:assert/strict";
import { test } from "node:test";

import { buildLootParties } from "../src/utils/lootParties.js";

test("only active CPs enter the draw, even without a clan", () => {
  const roster = [
    { name: "Assassins", status: "active", clan: "" },
    { name: "Utopia", status: "seasonal" },
    { name: "Old", status: "inactive" },
    { name: "IronGates", status: "active", clan: "Nieogary" },
  ];
  const saved = [{ id: "old", name: " irongates ", active: false }, { name: "Old", active: true }];
  const parties = buildLootParties(roster, saved);
  assert.deepEqual(parties.map((p) => [p.name, p.active]), [["Assassins", true], ["IronGates", false]]);
  assert.equal(new Set(parties.map((p) => p.id)).size, 2);
  assert.deepEqual(buildLootParties([...roster].reverse(), parties), [...parties].reverse());
});
