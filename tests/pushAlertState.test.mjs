import assert from "node:assert/strict";
import test from "node:test";

import { createPushAlertController, shouldShowAlertBell } from "../src/utils/pushAlertState.js";

test("active alert remains visible and cancellable even close to or after spawn", () => {
  assert.equal(shouldShowAlertBell({ leadTimeMinutes: 30 }, 1000, 30), true);
  assert.equal(shouldShowAlertBell({ leadTimeMinutes: 30 }, -1000, 30), true);
  assert.equal(shouldShowAlertBell(null, 5 * 60000, 30), false);
  assert.equal(shouldShowAlertBell(null, 31 * 60000, 30), true);
});

test("stale reads do not overwrite a newer mutation; later sync consumes alerts", async () => {
  let finishRead;
  let current;
  let pending;
  const controller = createPushAlertController({
    read: () => new Promise((resolve) => { finishRead = resolve; }),
    write: async () => ({ Zaken: { leadTimeMinutes: 30 } }),
    apply: (alerts) => { current = alerts; },
    setPending: (value) => { pending = value; },
  });

  const refresh = controller.refresh();
  await Promise.resolve();
  await controller.update({});
  finishRead({});
  await refresh;
  assert.deepEqual(current, { Zaken: { leadTimeMinutes: 30 } });
  assert.equal(pending, false);

  const next = controller.refresh();
  await Promise.resolve();
  finishRead({});
  await next;
  assert.deepEqual(current, {});
});

test("failed mutation keeps confirmed state and releases lock", async () => {
  let writes = 0;
  let applied = 0;
  let pending;
  let reject;
  const controller = createPushAlertController({
    read: async () => ({}),
    write: () => {
      writes++;
      return new Promise((_, fail) => { reject = fail; });
    },
    apply: () => { applied++; },
    setPending: (value) => { pending = value; },
  });
  const first = controller.update({});
  await controller.update({});
  reject(new Error("offline"));
  await assert.rejects(first);
  assert.equal(writes, 1);
  assert.equal(applied, 0);
  assert.equal(pending, false);
});
