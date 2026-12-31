import assert from "node:assert/strict";
import { test } from "node:test";

import { participantEdit, participantRefreshPatch, registrationIsClosed } from "../src/utils/siegeParticipants.js";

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

const siege = Date.UTC(2027, 0, 3, 18);
const next = Date.UTC(2027, 0, 17, 18);
const closed = { alliance: ["A"], enemy: ["B"], registrationClosedFor: siege };

test("closing registration for an occurrence patches only its status, and requires Save instead of Update", () => {
  const saved = { alliance: ["A"], enemy: ["B"] };
  const edit = participantEdit(saved, { ...saved, registration: { occurrence: siege, closed: true } }, siege);
  assert.equal(edit.registrationClosed, true);
  assert.deepEqual(edit.changes, { "siegeParticipants/registrationClosedFor": siege });
  assert.equal(participantRefreshPatch(edit, timestamp), null);
});

test("reopening clears only the current closure; timestamp-only refresh preserves the stored closure", () => {
  const edit = participantEdit(closed, { ...closed, registration: { occurrence: siege, closed: false } }, siege);
  assert.deepEqual(edit.changes, { "siegeParticipants/registrationClosedFor": null });
  assert.equal(edit.registrationClosed, false);
  const unchanged = participantEdit(closed, closed, siege);
  assert.equal(unchanged.registrationClosed, true);
  assert.deepEqual(participantRefreshPatch(unchanged, timestamp), { "siegeParticipants/updatedAt": timestamp });
});

test("a stored closure or unsaved closure draft never carries to the next siege", () => {
  assert.equal(registrationIsClosed(closed, siege), true);
  assert.equal(registrationIsClosed(closed, next), false);
  assert.equal(registrationIsClosed(closed, null), false);
  assert.equal(registrationIsClosed({ registrationClosedFor: String(siege) }, siege), false);
  const stale = participantEdit(closed, { ...closed, registration: { occurrence: siege, closed: true } }, next);
  assert.equal(stale.registrationClosed, false);
  assert.deepEqual(stale.changes, {});
  const undated = participantEdit({}, { registration: { occurrence: null, closed: true } }, null);
  assert.equal(undated.registrationClosed, false);
  assert.deepEqual(undated.changes, {});
});

test("closing registration and editing names can be saved together without modifying other holdings", () => {
  const saved = { alliance: ["A"], enemy: ["B"] };
  const edit = participantEdit(saved, {
    ...saved, alliance: "A,C", registration: { occurrence: siege, closed: true },
  }, siege);
  assert.deepEqual(edit.changes, {
    "siegeParticipants/alliance": ["A", "C"],
    "siegeParticipants/registrationClosedFor": siege,
  });
});
