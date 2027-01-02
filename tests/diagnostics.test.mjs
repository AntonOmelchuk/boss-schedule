import assert from "node:assert/strict";
import test from "node:test";

import { diagnosticTotals, filterDiagnostics } from "../src/utils/diagnostics.js";

const rows = [
  { day: 20, source: "dev", level: "ERROR", service: "frontend", count: 2 },
  { day: 20, source: "shared", level: "WARNING", service: "google_sheets", count: 5 },
  { day: 14, source: "production", level: "CRITICAL", service: "api", count: 1 },
  { day: 13, source: "shared", level: "ERROR", service: "api", count: 20 },
];
const all = { period: "week", source: "all", service: "all", level: "all" };
const now = 20 * 86400000;

test("UTC retention and combined diagnostic filters", () => {
  assert.equal(filterDiagnostics(rows, all, now).length, 3);
  assert.deepEqual(filterDiagnostics(rows, { ...all, source: "dev", level: "ERROR" }, now), [rows[0]]);
  assert.deepEqual(filterDiagnostics(rows, { ...all, period: "day", service: "api" }, now), []);
});
test("grouped counts are summed, not treated as unique incidents", () => {
  assert.deepEqual(diagnosticTotals(filterDiagnostics(rows, all, now)), {
    WARNING: 5, ERROR: 2, CRITICAL: 1, total: 8,
  });
});
