import assert from "node:assert/strict";
import { test } from "node:test";

import { createDashboard } from "../src/services/dashboard.js";

const epoch = 1700000000000;
const stats = { pareto: [{ cp_name: "BrB1", points: 850 }] };
const timeline = { timeline: [{ BrB1: 9 }], current_snapshot: [] };
const summary = { total_events: 1 };
const points = { stats, timeline, summary };

function setup(t, data = points) {
  const saved = new Map();
  const storage = {
    getItem: (key) => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value),
  };
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: storage });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  });
  let now = epoch;
  t.mock.method(Date, "now", () => now);
  const request = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ data, updated_at: now / 1000, stale: false }),
  );
  return { saved, storage, request, advance: (ms) => { now += ms; } };
}

test("one request serves concurrent mounts, tab changes and reloads for five minutes", async (t) => {
  const { request, advance } = setup(t);
  const api = createDashboard("https://test", "points");
  const pending = api.refresh();
  assert.equal(pending, api.refresh());
  const first = await pending;
  assert.deepEqual(first.data, { statsData: stats, timelineData: timeline, summaryData: summary });
  assert.equal(request.mock.calls[0].arguments[0], "https://test/api/alliance-stats");
  const next = createDashboard("https://test", "points");
  advance(299999);
  assert.deepEqual(next.current(), first);
  assert.deepEqual(await next.refresh(), first);
  assert.equal(request.mock.callCount(), 1);
  advance(1);
  assert.equal(next.needsUpdate(), true);
  assert.equal((await next.refresh()).updatedAt, epoch + 300000);
  assert.equal(request.mock.callCount(), 2);
});

test("manual refresh and an upstream outage preserve the correct last update", async (t) => {
  const { request, advance } = setup(t);
  const api = createDashboard("", "points");
  const good = await api.refresh();
  advance(31000);
  request.mock.mockImplementationOnce(async () => new Response(null, { status: 503 }));
  assert.deepEqual(await api.refresh(true), { ...good, stale: true });
  assert.equal(request.mock.calls[1].arguments[0], "/api/alliance-stats?refresh=true");
  assert.equal(api.needsUpdate(), false);
  advance(30000);
  assert.equal(api.needsUpdate(), true);
  const recovered = await api.refresh();
  assert.equal(recovered.stale, false);
  assert.equal(recovered.updatedAt, epoch + 61000);
  advance(86400000);
  assert.equal(api.current(), null);
});

test("an older worker, bad data or corrupt storage cannot replace good rankings", async (t) => {
  const { request, storage } = setup(t);
  storage.getItem = () => "bad JSON";
  const api = createDashboard("", "points");
  assert.equal(api.current(), null);
  const good = await api.refresh();
  for (const response of [
    { data: points, updated_at: epoch / 1000 - 1 },
    { data: { ...points, timeline: { timeline: [] } } },
  ]) {
    request.mock.mockImplementationOnce(async () => Response.json(response));
    assert.deepEqual(await api.refresh(true), { ...good, stale: true });
  }
});

test("only a missing combined endpoint uses the legacy timeline", async (t) => {
  const { request } = setup(t);
  request.mock.mockImplementation(async (url) => {
    if (url.endsWith("alliance-stats")) return new Response(null, { status: 404 });
    return Response.json(url.endsWith("timeline") ? { data: timeline, summary } : { data: stats });
  });
  const result = await createDashboard("", "points").refresh();
  assert.deepEqual(result.data, { statsData: stats, timelineData: timeline, summaryData: summary });
  assert.equal(request.mock.callCount(), 3);
});

test("an unavailable API never turns into a cached empty success", async (t) => {
  const { request, saved } = setup(t);
  request.mock.mockImplementation(async () => { throw new TypeError("offline"); });
  const api = createDashboard("", "points");
  assert.equal(await api.refresh(), null);
  assert.equal(await api.refresh(), null);
  assert.equal(request.mock.callCount(), 1);
  assert.equal(saved.size, 0);
});

test("epics use an independent snapshot and work without writable localStorage", async (t) => {
  const epicData = {
    summary: {}, all_farmed_epics: [{ epic_name: "Orfen" }], epics_breakdown: {},
    cp_distribution: [], unassigned_loot: [],
  };
  const { storage, request } = setup(t, epicData);
  storage.setItem = () => { throw new Error("quota exceeded"); };
  const api = createDashboard("", "epic");
  assert.deepEqual((await api.refresh()).data, { epicData });
  assert.equal(api.needsUpdate(), false);
  assert.equal(request.mock.calls[0].arguments[0], "/api/epics");
  assert.equal(createDashboard("", "points").current(), null);
});
