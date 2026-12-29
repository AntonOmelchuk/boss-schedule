import assert from "node:assert/strict";
import { test } from "node:test";
import { epicAllocationWidth } from "../src/utils/epicCharts.js";
import { COLORS } from "../src/utils/partyComparison.js";

test("allocation chart reserves an independent readable slot for each CP", () => {
  assert.equal(epicAllocationWidth(0), 160);
  assert.equal(epicAllocationWidth(2), 264);
  assert.equal(epicAllocationWidth(50), 2760);
  assert.ok(epicAllocationWidth(75) > epicAllocationWidth(50));
});

test("muted comparison palette preserves five distinct legible CP colors", () => {
  assert.equal(new Set(COLORS).size, 5);
  const luminance = (hex) => {
    const channels = hex.slice(1).match(/../g).map((part) => {
      const x = parseInt(part, 16) / 255;
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };
  for (const color of COLORS) {
    assert.match(color, /^#[0-9a-f]{6}$/);
    assert.ok((luminance(color) + 0.05) / (luminance("#0b101b") + 0.05) >= 4.5);
  }
});
