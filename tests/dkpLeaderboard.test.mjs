import assert from "node:assert/strict";
import { test } from "node:test";

import { dkpLeaderboardRows } from "../src/utils/dkpLeaderboard.js";

const row = (cp_name, points, gb_pts_ratio) => ({ cp_name, points, gb_pts_ratio });
const names = (rows) => rows.map(({ cp_name }) => cp_name);

test("duplicate low-DKP CP never leaks into ratio mode when switching tabs", () => {
  const source = [
    row("IronGates", 4557, 0.123), row("FC", 275, 0),
    row("Sync", 176, 0.085), row("Sibby", 82, 0),
    row("Sibby", 82, 0), row("Boundary", 150, 0),
    row("Above", 151, 0.09), row("Zero", 0, 0),
  ];
  const snapshot = structuredClone(source);
  assert.deepEqual(names(dkpLeaderboardRows(source, false)),
    ["IronGates", "FC", "Sync", "Above", "Boundary", "Sibby"]);
  assert.deepEqual(names(dkpLeaderboardRows(source, true)),
    ["FC", "Sync", "Above", "IronGates"]);
  assert.deepEqual(names(dkpLeaderboardRows(source, false)),
    ["IronGates", "FC", "Sync", "Above", "Boundary", "Sibby"]);
  assert.deepEqual(source, snapshot);
});

test("case and edge whitespace variants use the first source row consistently", () => {
  const first = row("Alpha", 200, 0.2);
  const source = [first, row(" alpha ", 500, 0), row("Beta", 300, 0.1)];
  assert.deepEqual(dkpLeaderboardRows(source, false), [source[2], first]);
  assert.deepEqual(dkpLeaderboardRows(source, true), [source[2], first]);
});

test("empty input yields empty rankings", () => {
  assert.deepEqual(dkpLeaderboardRows([], false), []);
  assert.deepEqual(dkpLeaderboardRows([], true), []);
});
