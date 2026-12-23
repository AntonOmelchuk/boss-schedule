import assert from "node:assert/strict";
import { test } from "node:test";

import { discordCallback } from "../src/constants/deployment.js";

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
