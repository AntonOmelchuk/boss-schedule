import assert from "node:assert/strict";
import { test } from "node:test";
import { attendancePeriod } from "../src/utils/partyAttendance.js";
import { compareParties, comparisonLink, comparisonOptions, comparisonSelection } from "../src/utils/partyComparison.js";

const history = {
  timeline: [
    { action: "Core", "A & B": 9, C: 8, D: 9 },
    { action: "Core", "A & B": 0, C: 9 },
    { action: "QA", "A & B": 6, C: 3 },
  ],
  event_dates: ["2026-12-19", "2026-12-21", "2026-12-27"],
};
const names = comparisonOptions(history.timeline);
const week = attendancePeriod(history, 7, Date.parse("2026-12-27T23:59Z"));

test("shared URL preserves order and special characters, drops unknowns, duplicates and caps at five", () => {
  assert.deepEqual(names, ["A & B", "C", "D"]);
  const url = new URL(comparisonLink(["C", "A & B", "c", "fake", "D", "E", "F", "G"], 7), "https://example.org");
  assert.equal(url.searchParams.get("days"), "7");
  assert.equal(url.hash, "#compare");
  assert.deepEqual(comparisonSelection([...names, "E", "F", "G"], url.search), ["C", "A & B", "D", "E", "F"]);
});

test("CP totals, daily gaps, event rates and distributed loot use one UTC interval", () => {
  const epic = {
    cp_distribution: [{cp_name:"A&B"}],
    all_farmed_epics: ["2026-12-19", "2026-12-21", null].map((share_date) =>
      ({ share_date, assigned_cp:"A&B", is_shared:true, price_gb:22 })),
  };
  const { parties, daily, types } = compareParties(names, history, week, epic);
  assert.deepEqual(parties.map((p) => p.attendance), [50,100,0]);
  assert.deepEqual(parties.map((p) => p.efficiency), [0,50,null]);
  assert.deepEqual(parties.map((p) => p.online), [6,6,null]);
  assert.deepEqual(daily[0].values, [null,9,null]);
  assert.deepEqual(types[0].rates.map((r) => r.rate), [0,100,0]);
  assert.equal(parties[0].value, 22);
  assert.equal(parties[0].items, 1);
  assert.equal(parties[0].undated, 1);
  assert.equal(compareParties(names,history,attendancePeriod(history,0),epic).parties[0].value, 66);
});

test("missing epic data or empty periods leave metrics unavailable", () => {
  const empty = attendancePeriod(history, 7, Date.parse("2027-01-20"));
  const { parties, daily } = compareParties(names, history, empty);
  assert.equal(parties[0].items, undefined);
  assert.equal(parties[0].attendance, undefined);
  assert.deepEqual(daily, []);
});
