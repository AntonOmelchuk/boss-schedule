import assert from "node:assert/strict";
import test from "node:test";

import { subscribeConnectivity } from "../src/utils/connectivity.js";

test("online/offline events, resume and visibility all notify; cleanup removes listeners", () => {
  const target = new EventTarget();
  const page = new EventTarget();
  let updates = 0;
  const unsubscribe = subscribeConnectivity(() => { updates++; }, target, page);

  for (const type of ["online", "offline", "focus", "pageshow"]) {
    target.dispatchEvent(new Event(type));
  }
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(updates, 5);

  unsubscribe();
  target.dispatchEvent(new Event("offline"));
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(updates, 5);
});
