import assert from "node:assert/strict";
import { test } from "node:test";

import { participantEdit, participantRefreshPatch } from "../src/utils/siegeParticipants.js";

const timestamp = { ".sv": "timestamp" };

test("manual refresh writes only the existing server timestamp field, including empty lists", () => {
  for (const saved of [{ alliance: ["A"], enemy: ["B"] }, {}]) {
    const edit = participantEdit(saved, saved);
    assert.deepEqual(participantRefreshPatch(edit, timestamp), { "siegeParticipants/updatedAt": timestamp });
  }
});

test("manual refresh refuses to confirm unsaved participant changes or conflicts", () => {
  const saved = { alliance: ["A"], enemy: ["B"] };
  assert.equal(participantRefreshPatch(participantEdit(saved, { ...saved, enemy: ["C"] }), timestamp), null);
  assert.equal(participantRefreshPatch(participantEdit(saved, { ...saved, enemy: ["A"] }), timestamp), null);
});
