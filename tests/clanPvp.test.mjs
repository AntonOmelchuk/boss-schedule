import assert from "node:assert/strict";
import { test } from "node:test";

import { clanPvpProgress, clanPvpWindow, validPvpDate } from "../src/utils/clanPvp.js";

const start = Date.UTC(2026, 11, 23, 19);
test("progress runs for exactly one hour starting at 19:00 UTC", () => {
  assert.equal(clanPvpWindow(start - 1).next, start);
  assert.equal(clanPvpWindow(start - 1).active, false);
  assert.equal(clanPvpWindow(start).remaining, 3600);
  assert.equal(clanPvpWindow(start + 1800000).percent, 50);
  assert.equal(clanPvpWindow(start + 3599999).remaining, 1);
  assert.equal(clanPvpWindow(start + 3600000).active, false);
});

test("skip dates and next regroup always use server days", () => {
  const monday = Date.UTC(2026, 11, 28, 19);
  assert.equal(clanPvpWindow(Date.UTC(2026, 11, 26, 20)).next, monday);
  assert.equal(clanPvpWindow(Date.UTC(2026, 11, 27, 19)).active, false);
  assert.equal(clanPvpWindow(Date.UTC(2026, 11, 27, 19)).next, monday);
  assert.equal(validPvpDate("2026-12-25"), true);
  assert.equal(validPvpDate("2026-12-26"), false);
  assert.equal(clanPvpWindow(Date.UTC(2026, 11, 26, 18)).next, monday);
  for (const date of ["2026-12-27", "2026-02-30", "12/26/2026", ""]) assert.equal(validPvpDate(date), false);
});

test("preview and the real indicator share progress and stop at one hour", () => {
  for (const minute of [0, 30, 59]) {
    const elapsed = minute * 60000;
    const { active, percent, remaining } = clanPvpWindow(start + elapsed);
    assert.deepEqual(clanPvpProgress(elapsed), { active, percent, remaining });
  }
  assert.equal(clanPvpProgress(3600000).active, false);
});

test("disabled dates suppress the timer and advance the next regroup across weekends", () => {
  const friday = Date.UTC(2026, 11, 25, 19);
  const disabled = { "2026-12-25": true, "2026-12-28": true, "2026-12-29": false };
  assert.equal(clanPvpWindow(friday - 1, disabled).next, Date.UTC(2026, 11, 29, 19));
  assert.equal(clanPvpWindow(friday, disabled).active, false);
  assert.equal(clanPvpWindow(friday + 1, {}).active, true);
  assert.equal(clanPvpWindow(Date.UTC(2026, 11, 26, 19)).active, false);
});
