import assert from "node:assert/strict";
import { test } from "node:test";
import { createServer } from "vite";

test("old saved PVP preferences do not disable Clan Events", async () => {
  const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, appType: "custom" });
  const saved = { state: { filters: { pvpEvents: false, siege: false } }, version: 0 };
  globalThis.window = { localStorage: {
    getItem: () => JSON.stringify(saved),
    setItem: (_, data) => Object.assign(saved, JSON.parse(data)),
  } };
  try {
    const { default: store } = await server.ssrLoadModule("/src/store/useAppStore.js");
    const filters = () => store.getState().filters;
    assert.equal(filters().pvpEvents, false);
    assert.equal(filters().siege, false);
    assert.equal(filters()["clan-events"], true);
    store.getState().toggleFilter("clan-events");
    store.getState().toggleFilter("pvpEvents");
    assert.equal(saved.state.filters["clan-events"], false);
    assert.equal(saved.state.filters.pvpEvents, true);
    store.getState().toggleAllFilters(true);
    assert.equal(filters()["clan-events"], true);
  } finally {
    delete globalThis.window;
    await server.close();
  }
});
