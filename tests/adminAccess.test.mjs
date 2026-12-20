import assert from "node:assert/strict";
import { test } from "node:test";

import { canAccessAdmin, ROLES } from "../src/constants/roles.js";

test("profile shortcut and admin route allow signed-in staff with admin tabs", () => {
  for (const role of [ROLES.ADMIN, ROLES.CO_ADMIN, ROLES.ASSISTANT, ROLES.ALLY_HEAD,
    ROLES.ALLY_GENERAL, ROLES.RAID_CALLER]) {
    assert.equal(canAccessAdmin({ isAuthenticated: true, user: { role } }), true, role);
    assert.equal(canAccessAdmin({ isAuthenticated: false, user: { role } }), false, role);
  }
});

test("guests, members, CP leaders and unknown roles have no admin access", () => {
  assert.equal(canAccessAdmin({ isAuthenticated: false, user: null }), false);
  assert.equal(canAccessAdmin({ isAuthenticated: true, user: null }), false);
  for (const role of [ROLES.MEMBER, ROLES.CP_LEADER, "UNKNOWN", undefined]) {
    assert.equal(canAccessAdmin({ isAuthenticated: true, user: { role } }), false);
  }
});
