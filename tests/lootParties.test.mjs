import assert from "node:assert/strict";
import { test } from "node:test";

import { buildPartyOptions } from "../src/utils/partySelection.js";

test("only active CPs enter the draw, even without a clan", () => {
  const roster = [
    { name: "Assassins", status: "active", clan: "" },
    { name: "Utopia", status: "seasonal" },
    { name: "Old", status: "inactive" },
    { name: "IronGates", status: "active", clan: "Nieogary" },
  ];
  const saved = [{ id: "old", name: " irongates ", active: false }, { name: "Old", active: true }];
  const parties = buildPartyOptions(roster, saved);
  assert.deepEqual(parties.map((p) => [p.name, p.active]), [["Assassins", true], ["IronGates", false]]);
  assert.equal(new Set(parties.map((p) => p.id)).size, 2);
  assert.deepEqual(buildPartyOptions([...roster].reverse(), parties), [...parties].reverse());
});
