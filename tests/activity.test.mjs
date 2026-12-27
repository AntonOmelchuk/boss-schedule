import assert from "node:assert/strict";
import { test } from "node:test";

import { launchDetails, matchesLaunch, summarizeActivity, watchLaunch } from "../src/services/activity.js";

test("launch dimensions exclude identity, platform and browser", () => {
  const ipad = { userAgent: "Macintosh AppleWebKit Safari/605", maxTouchPoints: 5 };
  assert.deepEqual(launchDetails(ipad, "standalone"), { mobile: true, mode: "pwa" });
  assert.deepEqual(launchDetails({ userAgent: "Android Chrome/120" }, "browser"), { mobile: true, mode: "browser" });
  assert.deepEqual(launchDetails({ userAgent: "Windows" }, "fullscreen"), { mobile: false, mode: "browser" });
  assert.equal(launchDetails({ userAgent: "Android" }, "twa").mode, "pwa");
});

test("each dashboard filter accounts for the full count in its buckets", () => {
  const launches = [
    { build: "new", count: 8, mobile: true, mode: "browser" },
    { build: "old", count: 3, mobile: true, mode: "pwa" },
    { build: "old", count: 1, mobile: false, mode: "pwa" },
  ];
  const counts = summarizeActivity({ launches }, "new");
  assert.deepEqual(counts, { total: 12, latest: 8, outdated: 4, pwa: 3, browser: 8, desktop: 1 });
  for (const [key, count] of Object.entries(counts)) {
    const rows = launches.filter((row) => matchesLaunch(row, "new", key));
    assert.equal(rows.reduce((sum, row) => sum + row.count, 0), count);
  }
  const unknown = summarizeActivity({ launches }, undefined);
  assert.equal(unknown.outdated, 0);
  assert.equal(unknown.latest, 0);
});

test("wait for visible online launch, clean up on unmount and never count subsequent resumes", (t) => {
  const doc = globalThis.document = new EventTarget();
  globalThis.window = new EventTarget();
  Object.defineProperty(navigator, "onLine", { configurable: true, writable: true, value: false });
  let sent = 0;
  t.after(() => {
    delete globalThis.document;
    delete globalThis.window;
    delete navigator.onLine;
  });
  watchLaunch(async () => { sent++; })();
  watchLaunch(async () => { sent++; });
  doc.hidden = true;
  navigator.onLine = true;
  window.dispatchEvent(new Event("online"));
  assert.equal(sent, 0);
  doc.hidden = false;
  doc.dispatchEvent(new Event("visibilitychange"));
  doc.dispatchEvent(new Event("visibilitychange"));
  window.dispatchEvent(new Event("online"));
  assert.equal(sent, 1);
});
