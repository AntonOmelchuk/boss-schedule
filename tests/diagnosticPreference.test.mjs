import assert from "node:assert/strict";
import { test } from "node:test";

import { getInstallation, setSharing } from "../src/services/diagnosticPreference.js";

function storage(t) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const data = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
      removeItem: (key) => data.delete(key),
    },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  });
  return data;
}

test("the preference outlives seven-day report retention until revoked or site data is cleared", (t) => {
  const data = storage(t);
  assert.equal(getInstallation("123"), null);
  assert.equal(data.size, 0);
  setSharing("123", true);
  const first = getInstallation("123");
  assert.ok(first);
  const future = Date.now() + 365 * 86400000;
  t.mock.method(Date, "now", () => future);
  assert.equal(getInstallation("123"), first);
  assert.equal(getInstallation(null), null);
  assert.equal(getInstallation("456"), null);
  setSharing(null, true);
  assert.notEqual(getInstallation(null), first);
  setSharing("123", false);
  assert.equal(getInstallation("123"), null);
  assert.ok(getInstallation(null));
  setSharing("123", true);
  assert.notEqual(getInstallation("123"), first);
  data.clear();
  assert.equal(getInstallation("123"), null);
});

test("the old time-limited prompt cannot opt someone into ongoing diagnostics", (t) => {
  const data = storage(t);
  const devId = crypto.randomUUID();
  data.set("diagnostics:v1:123", devId);
  data.set("diagnostics:v1:guest", "off");
  assert.equal(getInstallation("123"), null);
  assert.equal(getInstallation(null), null);
  setSharing("123", true);
  assert.equal(getInstallation("123"), devId);
  assert.equal(data.get("diagnostics:v1:123"), "off");
  setSharing("123", false);
  assert.equal(getInstallation("123"), null);
});

test("blocked or corrupt browser storage keeps reporting off", (t) => {
  const data = storage(t);
  data.set("diagnostics:v2:guest", "on");
  assert.equal(getInstallation(null), null);
  t.mock.method(localStorage, "getItem", () => { throw new Error("Storage disabled"); });
  assert.equal(getInstallation("123"), null);
});
