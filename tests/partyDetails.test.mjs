import assert from "node:assert/strict";
import { test } from "node:test";

import { attendancePeriod } from "../src/utils/partyAttendance.js";
import {
  matchParty, membersWithAttendance, partyBreakdown, partyIdentity, partySummary, periodDays, trend,
} from "../src/utils/partyDetails.js";
import { partyLink } from "../src/utils/partyLink.js";
import { partyLoot } from "../src/utils/partyLoot.js";

const history = {
  event_dates: ["2026-12-21", "2026-12-27", "2026-12-28", "2026-12-28", "2027-01-03", "2027-01-04"],
  timeline: [
    { A: 7 }, { A: 8 }, { action: "QA", A: 9, B: 5 }, { action: "QA", B: 7 },
    { action: "Siege", A: 8 }, { A: 9 },
  ],
};
const now = Date.parse("2027-01-03T01:00:00Z");
const week = attendancePeriod(history, 7, now);

test("links encode names and periods, defaulting to 30 days", () => {
  assert.equal(partyLink(" A & B#1 ", 90), "/statistics/cp/A%20%26%20B%231?days=90");
  assert.equal(periodDays("0"), 0);
  for (const value of [null, "", "1", "-7", "30days"]) assert.equal(periodDays(value), 30);
});

test("identities preserve absolute DKP rank and avoid guessing between similar CPs", () => {
  const stats = { pareto: [{ cp_name: "Iron Gates", points: 8 }, { cp_name: "Other", points: 22 }] };
  const event = { action: "QA", total_players: 9, IronGates: 9 };
  assert.deepEqual(partyIdentity("iron-gates", stats, [event]), {
    name: "IronGates", column: "IronGates", points: 8, rank: 2,
  });
  assert.equal(partyIdentity("action", stats, [event]).column, undefined);
  assert.equal(partyIdentity("iron-gates", stats, [{ ...event, "iron-gates": 2 }]).rank, null);
  assert.equal(matchParty(["BrB1", "BrB2"], "brb"), undefined);
  assert.equal(matchParty(["AB", "A B"], "ab"), undefined);
  assert.equal(matchParty(["AB", "A B"], "A B"), "A B");
});

test("adjacent UTC weeks across New Year agree with ranking denominators", () => {
  const { current, previous, previousStart, previousEnd } = partySummary(history, week, "A");
  assert.equal(previousStart, "2026-12-21");
  assert.equal(previousEnd, "2026-12-27");
  assert.deepEqual(current, {
    attended: 2, total: 3, full: 1, missed: 1, attendance: 67, online: 8.5, efficiency: 50,
  });
  assert.equal(current.online, week.averageOnline.find((row) => row.cpName === "A").avgOnline);
  assert.equal(trend(current, previous, "attendance"), -33);
  assert.equal(trend(current, previous, "online"), 1);
  assert.equal(trend(current, previous, "efficiency"), 50);
  assert.equal(trend(current, previous, "missed"), 1);
});

test("insufficient coverage, first appearances and All Time have no invented trends", () => {
  assert.equal(partySummary(history, week, "B").previous, undefined);
  assert.equal(partySummary(history, attendancePeriod(history, 0, now), "A").previous, undefined);
  const short = { timeline: history.timeline.slice(1), event_dates: history.event_dates.slice(1) };
  assert.equal(partySummary(short, week, "A").previous, undefined);
  const missing = partySummary(history, week, "C");
  assert.equal(missing.current.attendance, 0);
  assert.equal(missing.current.online, null);
  assert.equal(missing.current.efficiency, null);
  assert.equal(trend(missing.current, undefined, "online"), null);
  assert.equal(partySummary(history, week, undefined), null);
});

test("daily online weights participating CPs per event and missed events remain visible", () => {
  const { daily, events, types, weekdays } = partyBreakdown(history, week, "A");
  assert.deepEqual(daily[0], {
    date: "2026-12-28", attendance: 50, total: 2, attended: 1, online: 9, average: 7,
  });
  assert.equal(types[0].name, "QA");
  assert.equal(types[0].rate, 50);
  assert.equal(weekdays[0].rate, 50);
  assert.equal(weekdays[1].rate, null);
  assert.equal(weekdays[6].rate, 100);
  assert.deepEqual(events.map((row) => row.count), [8, 0, 9]);
});

const drop = (farm, share, cp = "A") => ({
  farm_date: farm, share_date: share, price_gb: 45, assigned_cp: cp, is_shared: true,
});

test("loot uses share dates, counts undated items only in All Time and respects UTC boundaries", () => {
  const rows = [
    drop("20-Jun", "23-Jun"), drop("27-Dec", "28-Dec"), drop("28-Dec", "3-Jan"),
    drop("29-Dec", "4-Jan"), drop("30-Dec", ""), drop("30-Dec", "Raid Calling"),
    drop("31-Dec", "31-Feb"), drop("31-Dec", "1-Jan", "B"), { ...drop("31-Dec", "1-Jan"), is_shared: false },
  ];
  const result = partyLoot(rows, "A", week);
  assert.deepEqual(result.items.map((item) => item.date), ["2027-01-03", "2026-12-28"]);
  assert.equal(result.total, 90);
  assert.equal(result.undated, 3);
  assert.equal(partyLoot(rows, "A", { start: null }).total, 315);
});

test("chronological farm rows advance the year even when a CP has no drops in December", () => {
  const rows = [
    drop("20-Jun", "23-Jun"), drop("26-Dec", null, "B"), drop("1-Jan", "2-Jan"),
    drop("2-Jan", "2027-01-03"), drop("3-Jan", "3-Jan-2027"),
  ];
  const result = partyLoot(rows, "A", week);
  assert.deepEqual(result.items.map((item) => item.date), ["2027-01-03", "2027-01-03", "2027-01-02"]);
  assert.equal(partyLoot(rows, "A", {}).items.at(-1).date, "2026-06-23");
});

test("member rankings exclude zero-event rows without changing the CP roster or source data", () => {
  const activity = {
    members: ["A", "B", "C"],
    periods: {
      7: [{ name: "A", attended_events: 0 }, { name: "B", attended_events: 1, attendance_pct: 0 }],
      30: [{ name: "A", attended_events: 2 }, { name: "B", attended_events: 1 }],
      90: [{ name: "C", attended_events: 0 }],
    },
  };
  const original = structuredClone(activity);
  assert.deepEqual(membersWithAttendance(activity.periods[7]).map((member) => member.name), ["B"]);
  assert.deepEqual(membersWithAttendance(activity.periods[30]).map((member) => member.name), ["A", "B"]);
  assert.deepEqual(membersWithAttendance(activity.periods[90]), []);
  assert.deepEqual(membersWithAttendance([]), []);
  assert.deepEqual(activity, original);
});
