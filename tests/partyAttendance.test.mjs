import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchAllianceStats } from "../src/services/allianceStats.js";
import { buildPartyRankings } from "../src/utils/partyAttendance.js";

const names = (list) => list.map((row) => row.cpName);

test("CPs appearing after the first event enter all charts with the right denominators", () => {
  const rankings = buildPartyRankings([
    { date: "01-Dec", action: "QA", event_label: "01-Dec - QA", total_players: 100, First: 8 },
    { BrB1: 9, First: 8 },
    { BrB1: "10" },
    { BrB1: 1 },
    { BrB1: 0, First: 4 },
  ]);
  assert.deepEqual(names(rankings.fullParty), ["BrB1", "First"]);
  assert.deepEqual(names(rankings.averageOnline), ["First", "BrB1"]);
  assert.deepEqual(names(rankings.consistency), ["First", "BrB1"]);
  assert.deepEqual(rankings.fullParty[0], {
    cpName: "BrB1", attendedEvents: 3, totalEvents: 5, fullPartyCount: 2,
    fullPartyRate: 67, avgOnline: 6.7, attendanceRate: 60,
  });
  assert.equal(rankings.fullParty[1].fullPartyCount, 0);
});

test("a small sample stays visible below 10+ events, with attendance breaking average ties", () => {
  const events = Array.from({ length: 11 }, (_, i) => ({
    New: i < 9 ? 10 : 0, Regular: i < 10 ? 6 : 0, More: 6, High: i < 10 ? 7 : 0,
  }));
  const { averageOnline, fullParty } = buildPartyRankings(events);
  assert.deepEqual(names(averageOnline), ["High", "More", "Regular", "New"]);
  assert.equal(fullParty[0].cpName, "New");
});

test("full parties rank by total count first, then the share of events attended", () => {
  const { fullParty } = buildPartyRankings([
    { Consistent: 9, HighRate: 9, LowRate: 9 },
    { Consistent: 10, HighRate: 0, LowRate: 1 },
    { Consistent: 1, HighRate: 0, LowRate: 1 },
  ]);
  assert.deepEqual(names(fullParty), ["Consistent", "HighRate", "LowRate"]);
});

test("empty history and zero attendance never yield NaN or phantom participation", () => {
  assert.deepEqual(buildPartyRankings([]), { fullParty: [], averageOnline: [], consistency: [] });
  const { fullParty } = buildPartyRankings([0, -1, "", null, "n/a", Infinity].map((Empty) => ({ Empty })));
  assert.equal(fullParty.length, 1);
  assert.equal(fullParty[0].attendedEvents, 0);
  assert.equal(fullParty[0].avgOnline, 0);
  assert.equal(fullParty[0].fullPartyRate, 0);
  assert.equal(fullParty[0].attendanceRate, 0);
});

for (const bundled of [true, false]) {
  test(bundled ? "dashboard uses one timeline request for events and summary" : "older API falls back to /summary", async (t) => {
    const summary = { total_events: 1 };
    const timeline = { timeline: [{ BrB1: 9 }], current_snapshot: [] };
    const stats = { pareto: [] };
    const replies = {
      "/api/cp-stats": { data: stats },
      "/api/timeline": { data: timeline, summary: bundled ? summary : undefined },
      "/api/summary": { data: summary },
    };
    const calls = [];
    t.mock.method(globalThis, "fetch", async (url) => {
      calls.push(url);
      return Response.json(replies[url]);
    });
    const result = await fetchAllianceStats("");
    assert.deepEqual(result, { statsData: stats, timelineData: timeline, summaryData: summary });
    assert.deepEqual(calls, bundled ? ["/api/cp-stats", "/api/timeline"] : Object.keys(replies));
  });
}
