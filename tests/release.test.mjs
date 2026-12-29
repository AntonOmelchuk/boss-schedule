import assert from "node:assert/strict";
import { test } from "node:test";

import { DEFAULT_UPDATE_POLICY, parseUpdatePolicy } from "../src/constants/appUpdates.js";
import { activateRelease, latestRelease } from "../src/services/release.js";
import { canReloadAutomatically, createReleaseController } from "../src/services/releaseController.js";

const flush = () => new Promise((resolve) => setImmediate(resolve));

function fixture({ path = "/", build = "new", version = "1.12.8", fail = false, storage = new Map() } = {}) {
  let now = 100000;
  let next = build;
  let error = fail;
  let modal = false;
  let editing = false;
  let reads = 0;
  let loads = 0;
  let activations = 0;
  let activation;
  let readGate;
  const intervals = new Map();
  const timeouts = new Map();
  let timer = 0;
  const doc = Object.assign(new EventTarget(), {
    hidden: false, querySelector: () => modal,
    activeElement: { matches: () => editing },
  });
  const win = Object.assign(new EventTarget(), {
    location: { pathname: path },
    sessionStorage: { getItem: (key) => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    setInterval: (fn, ms) => { intervals.set(++timer, { fn, ms }); return timer; },
    clearInterval: (id) => intervals.delete(id),
    setTimeout: (fn, ms) => { timeouts.set(++timer, { fn, ms }); return timer; },
    clearTimeout: (id) => timeouts.delete(id),
  });
  const nav = { onLine: true };
  const states = [];
  const controller = createReleaseController({
    current: "old", notify: (state) => states.push(state), win, doc, nav, now: () => now,
    readRelease: async () => {
      reads++;
      if (readGate) await readGate;
      if (error) throw new Error("failed");
      return { build: next, version };
    },
    activate: async (_container, allowed) => {
      activations++;
      if (activation) await activation;
      return Boolean(allowed());
    },
    reload: () => { loads++; },
  });
  return {
    controller, win, doc, nav, intervals, timeouts, states,
    get reads() { return reads; }, get loads() { return loads; }, get activations() { return activations; },
    get state() { return states.at(-1); },
    advance(ms) { now += ms; },
    set build(value) { next = value; },
    set fail(value) { error = value; },
    set modal(value) { modal = value; },
    set editing(value) { editing = value; },
    set activation(value) { activation = value; },
    set readGate(value) { readGate = value; },
    retry() {
      for (const [id, entry] of [...timeouts]) { timeouts.delete(id); entry.fn(); }
    },
  };
}

test("read uncached metadata, including hotfixes with unchanged package version", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "/version.json");
    assert.equal(options.cache, "no-store");
    return Response.json({ version: "1.12.8", build: "hotfix" });
  });
  assert.deepEqual(await latestRelease(), { version: "1.12.8", build: "hotfix" });
});

test("bad metadata cannot prompt a reload", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ version: "1.12.8" }));
  await assert.rejects(latestRelease);
});

test("missing policy uses defaults, invalid policy fails closed", () => {
  assert.deepEqual(parseUpdatePolicy(null), DEFAULT_UPDATE_POLICY);
  for (const intervalMinutes of [5, 15, 30, 60, 120]) {
    assert.deepEqual(parseUpdatePolicy({ enabled: false, intervalMinutes }), { enabled: false, intervalMinutes });
  }
  for (const value of [undefined, {}, { enabled: true, intervalMinutes: 1 },
    { enabled: "true", intervalMinutes: 5 }, { enabled: true, intervalMinutes: 5, extra: 1 }]) {
    assert.equal(parseUpdatePolicy(value), null);
  }
});

test("unknown or disabled policy never auto-checks; manual check and apply always work", async () => {
  const f = fixture({ path: "/alliance/loot" });
  f.win.dispatchEvent(new Event("online"));
  f.controller.setPolicy({ enabled: false, intervalMinutes: 120 });
  assert.equal(f.intervals.size, 0);
  assert.equal(f.reads, 0);
  await f.controller.check();
  assert.equal(f.state.status, "available");
  assert.equal(f.loads, 0);
  await f.controller.update();
  assert.equal(f.loads, 1);
  f.controller.dispose();
});

test("launch and visible/online checks are throttled; changing interval does not reset throttle", async () => {
  const f = fixture({ build: "old" });
  f.controller.setPolicy(DEFAULT_UPDATE_POLICY);
  await flush();
  assert.equal(f.state.status, "current");
  assert.equal(f.reads, 1);
  assert.equal([...f.intervals.values()][0].ms, 300000);
  f.controller.setPolicy({ enabled: true, intervalMinutes: 120 });
  assert.equal([...f.intervals.values()][0].ms, 7200000);
  f.win.dispatchEvent(new Event("online"));
  f.advance(59999);
  f.doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(f.reads, 1);
  f.advance(1);
  f.doc.hidden = true;
  f.doc.dispatchEvent(new Event("visibilitychange"));
  [...f.intervals.values()][0].fn();
  f.doc.hidden = false;
  f.nav.onLine = false;
  f.doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(f.reads, 1);
  f.nav.onLine = true;
  f.win.dispatchEvent(new Event("online"));
  await flush();
  assert.equal(f.reads, 2);
  f.controller.dispose();
  assert.equal(f.intervals.size, 0);
});

test("failed checks are throttled and checks never overlap", async () => {
  const f = fixture({ fail: true });
  let finish;
  f.readGate = new Promise((resolve) => { finish = resolve; });
  f.controller.setPolicy(DEFAULT_UPDATE_POLICY);
  f.advance(60000);
  f.win.dispatchEvent(new Event("online"));
  await f.controller.check();
  assert.equal(f.reads, 1);
  finish();
  await flush();
  assert.equal(f.state.status, "error");
  f.win.dispatchEvent(new Event("online"));
  await flush();
  assert.equal(f.reads, 2);
  f.win.dispatchEvent(new Event("online"));
  assert.equal(f.reads, 2);
  f.controller.dispose();
});

test("auto update is deferred on all write routes, dialogs, editing, and recent interaction", async () => {
  const f = fixture({ path: "/alliance/loot" });
  f.controller.setPolicy(DEFAULT_UPDATE_POLICY);
  await flush();
  assert.equal(f.state.status, "available");
  assert.equal(f.activations, 0);
  f.win.location.pathname = "/statistics";
  f.modal = true;
  f.retry();
  assert.equal(f.activations, 0);
  f.modal = false;
  f.editing = true;
  f.retry();
  assert.equal(f.activations, 0);
  f.editing = false;
  f.doc.dispatchEvent(new Event("pointerdown"));
  f.retry();
  assert.equal(f.activations, 0);
  f.advance(10000);
  f.retry();
  await flush();
  assert.equal(f.loads, 1);
  f.controller.dispose();
  for (const pathname of ["/admin", "/schedule", "/alliance/loot", "/marketplace", "/onboarding", "/new"]) {
    assert.equal(canReloadAutomatically({
      document: f.doc, location: { pathname }, lastInteraction: -Infinity, now: 0,
    }), false);
  }
});

test("policy/route changes during installation prevent auto reload", async () => {
  const f = fixture();
  let finish;
  f.activation = new Promise((resolve) => { finish = resolve; });
  f.controller.setPolicy(DEFAULT_UPDATE_POLICY);
  await flush();
  assert.equal(f.state.status, "updating");
  f.win.location.pathname = "/alliance/loot";
  f.controller.setPolicy({ enabled: false, intervalMinutes: 5 });
  finish();
  await flush();
  assert.equal(f.state.status, "available");
  assert.equal(f.loads, 0);
  f.controller.dispose();
});

test("session guard prevents repeated automatic reloads of a stale app but allows manual retry", async () => {
  const storage = new Map();
  const f = fixture({ storage });
  f.controller.setPolicy(DEFAULT_UPDATE_POLICY);
  await flush();
  assert.equal(f.loads, 1);
  f.controller.dispose();
  const stale = fixture({ storage });
  stale.controller.setPolicy(DEFAULT_UPDATE_POLICY);
  await flush();
  assert.equal(stale.loads, 0);
  await stale.controller.update();
  assert.equal(stale.loads, 1);
  stale.controller.dispose();
});

test("only activate on request, waiting for installation and activation", async () => {
  const worker = new EventTarget();
  const messages = [];
  worker.state = "installing";
  worker.postMessage = (message) => messages.push(message);
  const registration = { update: async () => { registration.installing = worker; } };
  const activated = activateRelease({ getRegistration: async () => registration });
  await flush();
  assert.deepEqual(messages, []);
  worker.state = "installed";
  worker.dispatchEvent(new Event("statechange"));
  assert.deepEqual(messages, [{ type: "SKIP_WAITING" }]);
  worker.state = "activated";
  worker.dispatchEvent(new Event("statechange"));
  assert.equal(await activated, true);
});

test("do not activate waiting worker when the safe route changes during installation", async () => {
  const worker = Object.assign(new EventTarget(), { state: "installing", postMessage: () => assert.fail() });
  let safe = true;
  const activated = activateRelease({ getRegistration: async () => ({ waiting: worker }) }, () => safe);
  await flush();
  safe = false;
  worker.state = "installed";
  worker.dispatchEvent(new Event("statechange"));
  assert.equal(await activated, false);
});

test("allow regular browser reloads and surface failed waiting workers", async () => {
  await activateRelease(undefined);
  await activateRelease({ getRegistration: async () => undefined });
  const waiting = Object.assign(new EventTarget(), { state: "redundant" });
  await assert.rejects(activateRelease({ getRegistration: async () => ({ waiting }) }));
});

test("version checkpoint 1.3.0 updates by build identity, not semantic version order", async () => {
  const f = fixture({ version: "1.3.0" });
  f.controller.setPolicy(DEFAULT_UPDATE_POLICY);
  await flush();
  assert.equal(f.loads, 1);
  f.controller.dispose();

  const sameBuild = fixture({ build: "old", version: "1.3.0" });
  sameBuild.controller.setPolicy(DEFAULT_UPDATE_POLICY);
  await flush();
  assert.equal(sameBuild.state.status, "current");
  assert.equal(sameBuild.loads, 0);
  sameBuild.controller.dispose();
});
