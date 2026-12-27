import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchAllianceStats } from "../src/services/allianceStats.js";
import { attendancePeriod, buildPartyRankings, byEfficiency, rankedMatches } from "../src/utils/partyAttendance.js";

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
  for (const events of [[], [0, -1, "", null, "n/a", Infinity].map((Empty) => ({ Empty }))]) {
    const result = buildPartyRankings(events);
    assert.deepEqual(result.fullParty, []);
    assert.deepEqual(result.averageOnline, []);
    assert.deepEqual(result.consistency, []);
    assert.equal(result.summary.mvp, undefined);
  }
});

test("7 UTC dates include the cutoff, repeated days and new parties, with no 0/0 entries", () => {
  const history = {
    timeline: [
      { Old: 99, total_players: 99 },
      { A: 9, Old: 0, total_players: 11, event_label: "QA" },
      { A: 4, BrB1: 9, total_players: 13, event_label: "Core" },
      { A: 0, BrB1: 9, total_players: 9 },
      { Future: 4 }, { Unknown: 10 },
    ],
    event_dates: ["2026-12-28", "2026-12-29", "2027-01-04", "2027-01-04", "2027-01-05", null],
  };
  const now = Date.parse("2027-01-04T23:59:59Z");
  const week = attendancePeriod(history, 7, now);
  assert.equal(week.start, "2026-12-29");
  assert.deepEqual(week.partyNames, ["A", "BrB1"]);
  assert.deepEqual(week.summary, {
    totalEvents: 3, avgTurnout: 11, peak: { label: "Core", players: 13 }, mvp: "BrB1",
  });
  assert.equal(week.fullParty[0].fullPartyCount, 2);
  assert.equal(week.consistency[0].attendanceRate, 67);
  assert.equal(week.averageOnline[1].avgOnline, 6.5);
  assert.equal(attendancePeriod(history, 0, now).events.length, 6);
});

test("30 and 90 days have distinct cutoffs, empty windows do not reuse old rankings", () => {
  const history = { timeline: [{ A: 3 }, { B: 5 }], event_dates: ["2026-01-01", "2026-03-02"] };
  const now = Date.parse("2026-03-31T00:00:00Z");
  assert.deepEqual(attendancePeriod(history, 7, now).partyNames, []);
  assert.deepEqual(attendancePeriod(history, 30, now).partyNames, ["B"]);
  assert.deepEqual(attendancePeriod(history, 90, now).partyNames, ["A", "B"]);
  for (const dates of [undefined, [], [null, null], ["2026-01-01"]]) {
    const fallback = attendancePeriod({ ...history, event_dates: dates }, 7, now);
    assert.equal(fallback.period, 0);
    assert.equal(fallback.events.length, 2);
  }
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

test("Performance totals follow filtered events, not balances, rounded averages or excluded CPs", () => {
  const history = {
    timeline: [{ Old: 8 }, { A: 7, B: 3 }, { A: 9, B: 0 }],
    event_dates: ["2026-11-01", "2026-12-01", "2026-12-02"],
    current_snapshot: [{ cp_name: "A", points: 999 }],
  };
  const now = Date.parse("2026-12-02T18:00:00Z");
  assert.deepEqual(attendancePeriod(history, 7, now).performance, [
    { cpName: "A", players: 16 }, { cpName: "B", players: 3 },
  ]);
  assert.equal(attendancePeriod(history, 0, now).performance.length, 3);
  assert.deepEqual(attendancePeriod(history, 7, now + 10 * 86400000).performance, []);
});

test("search preserves positions and distinguishes exact profile matches in both row formats", () => {
  const rows = [{ cp_name: "Other" }, { cpName: "Iron Gates 2" }, { cp_name: "IronGates" }];
  const filter = { mine: "Iron Gates", query: "iron G" };
  assert.deepEqual(rankedMatches(rows, filter).map((row) => [row.index, row.own]), [[1, false], [2, true]]);
  assert.deepEqual(rankedMatches(rows, { ...filter, onlyMine: true }).map((row) => row.index), [2]);
  assert.deepEqual(rankedMatches(rows, { query: "none" }), []);
  assert.equal(rankedMatches(rows, { query: "" }).some((row) => row.own), false);
});

test("efficiency prioritizes established samples, uses exact ratios and then event count", () => {
  const row = (cpName, fullPartyCount, attendedEvents) => ({ cpName, fullPartyCount, attendedEvents });
  const rows = [row("New", 1, 1), row("A", 90, 100), row("B", 91, 101), row("C", 9, 10)];
  assert.deepEqual(names(byEfficiency(rows)), ["B", "A", "C", "New"]);
  assert.equal(rows[0].cpName, "New");
});
