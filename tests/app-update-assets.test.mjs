import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const source = (path) => readFileSync(new URL(path, import.meta.url));

test("native launch links point to PNGs at each declared physical size", () => {
  const html = source("../index.html").toString();
  const links = [...html.matchAll(/rel="apple-touch-startup-image" href="\/startup\/(\d+)x(\d+).png"\s+media="([^"]+)"/g)];
  assert.equal(links.length, 36);
  for (const [, width, height, media] of links) {
    const png = source(`../public/startup/${width}x${height}.png`);
    assert.equal(png.subarray(1, 4).toString(), "PNG");
    assert.equal(png.readUInt32BE(16), Number(width));
    assert.equal(png.readUInt32BE(20), Number(height));
    assert.match(media, /-webkit-device-pixel-ratio: [23]/);
  }
  assert.match(html, /id="startup-splash"/);
  assert.match(html, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(html, />\s*Loading\s*</i);
  assert.match(source("../vite.config.js").toString(), /"\*\*\/startup\/\*\.png"/);
});

test("update rule fragment permits public policy reads but restricts writes and validates fields", () => {
  const { rules } = JSON.parse(source("../firebase/app-updates.rules.json"));
  assert.deepEqual(Object.keys(rules), ["app_update_policy"]);
  const policy = rules.app_update_policy;
  assert.equal(policy[".read"], true);
  assert.match(policy[".write"], /auth.token.discord_id == auth.uid/);
  assert.match(policy[".write"], /'ADMIN'/);
  assert.doesNotMatch(policy[".write"], /'CO_ADMIN'|'CO-ADMIN'/);
  assert.equal(policy[".write"], "auth != null && auth.token.firebase.sign_in_provider == 'custom' && " +
    "auth.token.discord_id == auth.uid && root.child('users').child(auth.uid).child('role').val() == 'ADMIN' && " +
    "newData.exists()");
  assert.match(policy[".write"], /newData.exists\(\)/);
  assert.equal(policy.enabled[".validate"], "newData.isBoolean()");
  assert.equal(policy.$other[".validate"], false);
  for (const interval of [5, 15, 30, 60, 120]) {
    assert.ok(policy.intervalMinutes[".validate"].includes("newData.val() == " + interval));
  }
});

test("App Updates admin tab is visible only to ADMIN", () => {
  const page = source("../src/pages/AdminPage/AdminPage.jsx").toString();
  assert.match(page, /key: "APP_UPDATES",[\s\S]*?component: AppUpdatesModule,\s*allowedRoles: \[ROLES\.ADMIN\],/);
});

test("Settings keeps manual updates but does not expose administrator policy", () => {
  const settings = source("../src/components/SettingsModal/AppUpdates.jsx").toString();
  assert.doesNotMatch(settings, /copy\.automatic|policyStatus|intervalMinutes|policyText/);
  assert.match(settings, /onClick=\{check\}/);
  assert.match(settings, /onClick=\{update\}/);
  const admin = source("../src/pages/AdminPage/modules/AppUpdatesModule.jsx").toString();
  assert.match(admin, /copy\.automatic/);
  assert.match(admin, /settings\.intervalMinutes/);
});
