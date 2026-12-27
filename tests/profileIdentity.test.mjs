import assert from "node:assert/strict";
import { test } from "node:test";

import { canSaveProfileIdentity, CP_NAME_LIMIT, hasProfileIdentity, profileIdentityPatch } from "../src/utils/profileIdentity.js";

test("clearing a CP saves an empty assignment without changing nickname, role or other fields", () => {
  const user = { cp_name: "IronGates", char_name: "Player", role: "MEMBER", discord_id: "test" };
  assert.deepEqual({ ...user, ...profileIdentityPatch("", user.char_name) }, {
    ...user, cp_name: "", is_setup_complete: true,
  });
  assert.deepEqual(profileIdentityPatch("  ", " Player "), {
    cp_name: "", char_name: "Player", is_setup_complete: true,
  });
});

test("solo players and legacy profiles with nicknames can sign in without onboarding again", () => {
  assert.equal(hasProfileIdentity({ char_name: "Player", cp_name: "", is_setup_complete: true }), true);
  assert.equal(hasProfileIdentity({ char_name: "Player", cp_name: "" }), true);
  assert.equal(hasProfileIdentity({ char_name: "Player", cp_name: "IronGates" }), true);
  assert.equal(hasProfileIdentity({ char_name: "  ", cp_name: "", is_setup_complete: true }), false);
  assert.equal(hasProfileIdentity({ char_name: "", cp_name: "IronGates" }), false);
  assert.equal(hasProfileIdentity(null), false);
});

test("CP is optional, but nickname and existing validation limits still apply", () => {
  const cps = ["IronGates"];
  assert.equal(canSaveProfileIdentity("", "Player", cps, false), true);
  assert.equal(canSaveProfileIdentity("  ", "Player", [], true), true);
  assert.equal(canSaveProfileIdentity("", "", cps, false), false);
  assert.equal(canSaveProfileIdentity("", " ".repeat(2), cps, true), false);
  assert.equal(canSaveProfileIdentity("", "X".repeat(CP_NAME_LIMIT + 1), cps, true), false);
  assert.equal(canSaveProfileIdentity("IronGates", "Player", cps, false), true);
  assert.equal(canSaveProfileIdentity("Unknown", "Player", cps, false), false);
  assert.equal(canSaveProfileIdentity("Unknown", "Player", cps, true), true);
  assert.equal(canSaveProfileIdentity("X".repeat(CP_NAME_LIMIT + 1), "Player", cps, true), false);
});
