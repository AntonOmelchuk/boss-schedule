import assert from "node:assert/strict";
import { test } from "node:test";

import { clientDetails, filterMembers, summarizeActivity, watchActivity } from "../src/services/activity.js";

const members = [
  { nickname: "Alpha", build: "new", mobile: true, mode: "pwa" },
  { nickname: "Beta", build: "old", mobile: true, mode: "browser" },
  { nickname: "Gamma", build: "old", mobile: false, mode: "pwa" },
];

test("recognizes iPad desktop UA, mobile browsers and standalone mode without sending a full UA", () => {
  const ipad = { userAgent: "Macintosh AppleWebKit Safari/605", maxTouchPoints: 5 };
  assert.deepEqual(clientDetails(ipad, "standalone"), { platform: "iOS", browser: "Safari", mode: "pwa" });
  assert.deepEqual(clientDetails({ userAgent: "Android Chrome/120 Safari/537" }, "browser"), {
    platform: "Android", browser: "Chrome", mode: "browser",
  });
  assert.deepEqual(clientDetails({ userAgent: "Windows Chrome/120 Edg/120" }, "fullscreen"), {
    platform: "Windows", browser: "Edge", mode: "browser",
  });
  assert.equal(clientDetails({ userAgent: "iPhone CriOS/111" }, "browser").browser, "Chrome");
  assert.equal(clientDetails({ userAgent: "Android" }, "twa").mode, "pwa");
});

test("guest buckets contribute only to counts and desktop PWA stays in desktop", () => {
  const guests = [{ build: "new", count: 8, mobile: true, mode: "browser" }];
  assert.deepEqual(summarizeActivity({ members, guests }, "new"), {
    total: 11, guests: 8, latest: 9, outdated: 2, pwa: 1, browser: 9, desktop: 1,
  });
  const unknown = summarizeActivity({ members, guests }, undefined);
  assert.equal(unknown.outdated, 0);
  assert.equal(unknown.latest, 0);
});

test("filter on launch, the published build and a case-insensitive member name", () => {
  const search = (filter, text = "") => filterMembers(members, "new", filter, text).map((row) => row.nickname);
  assert.deepEqual(search("browser"), ["Beta"]);
  assert.deepEqual(search("pwa"), ["Alpha"]);
  assert.deepEqual(search("desktop"), ["Gamma"]);
  assert.deepEqual(search("latest"), ["Alpha"]);
  assert.deepEqual(search("outdated", " beTA "), ["Beta"]);
  assert.deepEqual(search("total"), ["Alpha", "Beta", "Gamma"]);
});

test("a hidden or offline page does not send, rapid returns coalesce and opting out removes listeners", async (t) => {
  const doc = globalThis.document = new EventTarget();
  globalThis.window = new EventTarget();
  Object.defineProperty(navigator, "onLine", { configurable: true, writable: true, value: false });
  let clock = 100000;
  t.mock.method(Date, "now", () => clock);
  let sent = 0;
  const stop = watchActivity(async () => { sent++; });
  t.after(() => {
    stop();
    delete globalThis.document;
    delete globalThis.window;
    delete navigator.onLine;
  });
  const resume = () => doc.dispatchEvent(new Event("visibilitychange"));
  resume();
  doc.hidden = true;
  navigator.onLine = true;
  window.dispatchEvent(new Event("online"));
  assert.equal(sent, 0);
  doc.hidden = false;
  resume();
  resume();
  await Promise.resolve();
  resume();
  assert.equal(sent, 1);
  clock += 900001;
  resume();
  await Promise.resolve();
  assert.equal(sent, 2);
  stop();
  clock += 900001;
  resume();
  assert.equal(sent, 2);
});
