import assert from "node:assert/strict";
import { test } from "node:test";

import { discordCallback, isLootTestEnvironment } from "../src/constants/deployment.js";

test("only the stable dev alias overrides the configured Discord callback", () => {
  const dev = "https://iron-gates-git-dev-tobe-l2.vercel.app";
  const prod = "https://iron-gates.vercel.app";
  const callback = prod + "/auth/callback";
  assert.equal(discordCallback(dev, callback), dev + "/auth/callback");
  for (const origin of [prod, dev + ".example.com", "https://other.vercel.app"]) {
    assert.equal(discordCallback(origin, callback), callback);
  }
  assert.equal(discordCallback("http://localhost:5173"), "http://localhost:5173/auth/callback");
});

test("loot test-mode controls are available only on stable dev and development builds, never production", () => {
  const dev = "https://iron-gates-git-dev-tobe-l2.vercel.app";
  const prod = "https://iron-gates.vercel.app";
  assert.equal(isLootTestEnvironment(dev), true);
  assert.equal(isLootTestEnvironment(prod), false);
  assert.equal(isLootTestEnvironment(prod, true), false);
  assert.equal(isLootTestEnvironment("https://other.vercel.app"), false);
  assert.equal(isLootTestEnvironment(dev + ".example.com"), false);
  assert.equal(isLootTestEnvironment("http://localhost:5173", true), true);
  assert.equal(isLootTestEnvironment("http://localhost:5173"), false);
});
