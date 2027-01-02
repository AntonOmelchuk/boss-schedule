import assert from "node:assert/strict";
import { test } from "node:test";

import { canManageLoot, canSaveLoot, ROLES } from "../src/constants/roles.js";
import { buildLootHistoryQuery, createLootDraw, indexLootStats } from "../src/utils/lootHistory.js";
import { persistedLoot } from "../src/utils/lootParties.js";

const parties = [{ id: "cp:alpha", name: "Alpha" }, { id: "cp:beta", name: "Beta" }];
const results = [{
  winnerPartyName: "Alpha",
  winnerPartyId: "cp:alpha",
  rolls: { "cp:alpha": 100, "cp:beta": 1 },
  items: [{ name: "Ring", count: 1, icon: "not persisted" }],
  customText: "",
}];

test("history snapshots all participants, winners and items; reload keeps the ID", () => {
  const draw = createLootDraw(parties, results, "draw-id");
  assert.deepEqual(draw, {
    id: "draw-id", mode: "classic", participants: ["Alpha", "Beta"],
    lots: [{ winner: "Alpha", items: [{ name: "Ring", count: 1 }], description: "" }],
  });
  assert.deepEqual(persistedLoot({ parties, results, draw, savedDrawId: draw.id }).draw, draw);
  assert.equal(persistedLoot({ parties, results, draw, savedDrawId: draw.id }).savedDrawId, draw.id);
  assert.equal(createLootDraw([...parties, { name: "Extra", custom: true }], results, "draw-id"), null);
  assert.equal(createLootDraw(parties, [], "draw-id"), null);
});

test("history save is limited to the designated roles", () => {
  for (const role of Object.values(ROLES)) {
    assert.equal(canSaveLoot({ isAuthenticated: true, user: { role } }), role !== ROLES.MEMBER);
  }
  assert.equal(canSaveLoot({ isAuthenticated: false, user: { role: ROLES.ADMIN } }), false);
});

test("history counts use the same normalized key as the roster", () => {
  const stats = indexLootStats([{ name: "  ALPHA ", played: 3, won: 2 }]);
  assert.deepEqual(stats.get("alpha"), { played: 3, won: 2 });
  assert.equal(stats.has("beta"), false);
});


test("test results never persist in browser storage, including the save ID", () => {
  const draw = createLootDraw(parties, results, "test-draw-id");
  assert.deepEqual(persistedLoot({ parties, results, draw, savedDrawId: draw.id, drawTest: true }), {
    parties, lots: undefined, results: [], draw: null, savedDrawId: null,
  });
  assert.deepEqual(persistedLoot({ parties, results, draw }).draw, draw);
});

test("test and administration access is limited to admins", () => {
  for (const role of Object.values(ROLES)) {
    assert.equal(canManageLoot({ isAuthenticated: true, user: { role } }),
      [ROLES.ADMIN, ROLES.CO_ADMIN].includes(role));
  }
  assert.equal(canManageLoot({ isAuthenticated: false, user: { role: ROLES.ADMIN } }), false);
});


test("analytics combines Classic and DKP regardless of mode while preserving scope and date filters", () => {
  for (const scope of ["official", "test"]) {
    for (const mode of ["classic", "weighted", "all"]) {
      const filters = { scope, mode, cp: "Alpha", start: "2026-12-01", end: "2026-12-30" };
      assert.deepEqual(Object.fromEntries(buildLootHistoryQuery(filters, 0, "analytics")), {
        scope, mode: "all", offset: "0", cp: "Alpha", start: "2026-12-01", end: "2026-12-30",
      });
      assert.equal(buildLootHistoryQuery(filters, 25, "history").get("mode"), mode);
    }
  }
});
