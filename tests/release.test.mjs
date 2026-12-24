import assert from "node:assert/strict";
import { test } from "node:test";

import { activateRelease, latestRelease, watchReleases } from "../src/services/release.js";

test("check uncached build identifiers, including releases with the same version", async (t) => {
  let build = "old";
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "/version.json");
    assert.equal(options.cache, "no-store");
    return Response.json({ version: "1.8.0", build });
  });
  const doc = globalThis.document = new EventTarget();
  globalThis.window = new EventTarget();
  Object.defineProperty(navigator, "onLine", { configurable: true, value: true });
  t.after(() => {
    stop();
    delete globalThis.document;
    delete globalThis.window;
    delete navigator.onLine;
  });
  let now = 100000;
  t.mock.method(Date, "now", () => now);
  const noticed = [];
  const stop = watchReleases("old", (release) => noticed.push(release?.build));
  const tick = async () => {
    now += 61000;
    doc.dispatchEvent(new Event("visibilitychange"));
    await new Promise((resolve) => setImmediate(resolve));
  };
  await tick();
  build = "hotfix";
  doc.hidden = true;
  await tick();
  assert.deepEqual(noticed, []);
  doc.hidden = false;
  await tick();
  await tick();
  assert.deepEqual(noticed, ["hotfix"]);
  build = "old";
  await tick();
  assert.deepEqual(noticed, ["hotfix", undefined]);
  stop();
  build = "another";
  await tick();
  assert.equal(noticed.length, 2);
});

test("bad metadata cannot prompt a reload", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ version: "1.8.0" }));
  await assert.rejects(latestRelease);
});

test("only activate on request, waiting for installation and activation", async () => {
  const worker = new EventTarget();
  const messages = [];
  worker.state = "installing";
  worker.postMessage = (message) => messages.push(message);
  const registration = { update: async () => { registration.installing = worker; } };
  const activated = activateRelease({ getRegistration: async () => registration });
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(messages, []);
  worker.state = "installed";
  worker.dispatchEvent(new Event("statechange"));
  assert.deepEqual(messages, [{ type: "SKIP_WAITING" }]);
  worker.state = "activated";
  worker.dispatchEvent(new Event("statechange"));
  await activated;
});

test("allow regular browser reloads and surface failed waiting workers", async () => {
  await activateRelease(undefined);
  await activateRelease({ getRegistration: async () => undefined });
  const waiting = Object.assign(new EventTarget(), { state: "redundant" });
  await assert.rejects(activateRelease({ getRegistration: async () => ({ waiting }) }));
});
