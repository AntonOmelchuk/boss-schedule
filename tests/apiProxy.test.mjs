import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { apiBaseUrl } from "../src/constants/deployment.js";

const { rewrites } = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url)));
const backend = "https://alliance-analytics.onrender.com";
const prod = "https://iron-gates.vercel.app";
const dev = "https://iron-gates-git-dev-tobe-l2.vercel.app";

test("both stable origins use the API rewrite before the SPA fallback, even with an old VITE_API_URL", () => {
  const fallback = rewrites.findIndex(({ destination }) => destination === "/index.html");
  const proxies = rewrites.slice(0, fallback).filter(({ source }) => source === "/api/:path*");
  assert.ok(fallback > 0);
  assert.equal(proxies.length, 2);
  for (const origin of [prod, dev]) {
    assert.equal(apiBaseUrl(origin, backend), "");
    const proxy = proxies.find(({ has }) => has?.some(({ type, value }) =>
      type === "host" && value === new URL(origin).hostname));
    assert.equal(proxy?.destination, backend + "/api/:path*");
  }
});

test("local, other hosts and similarly named previews retain their explicit API", () => {
  for (const origin of [undefined, "http://localhost:5173", dev + ".invalid", "https://another.vercel.app"]) {
    assert.equal(apiBaseUrl(origin), "http://localhost:8000");
    assert.equal(apiBaseUrl(origin, backend + "/"), backend);
  }
});
