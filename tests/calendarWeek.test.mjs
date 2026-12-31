import assert from "node:assert/strict";
import { test } from "node:test";

import { calendarWeek } from "../src/utils/calendarWeek.js";

const local = (y, m, d, h = 0, min = 0) => new Date(y, m - 1, d, h, min).getTime();
const event = (id, ts) => ({ id, ts });

test("only the actual Sunday of the displayed week is grouped, in time order", () => {
  const days = calendarWeek([
    event("old Sunday", local(2026, 12, 27, 18)),
    event("Sunday later", local(2027, 1, 3, 20)),
    event("next Sunday", local(2027, 1, 10, 18)),
    event("Sunday early", local(2027, 1, 3, 1)),
    event("Monday boundary", local(2027, 1, 4)),
    event("Friday", local(2027, 1, 1, 18)),
    event("invalid", NaN),
  ], local(2026, 12, 31, 12));
  assert.deepEqual(days.map(d => d.dateNumber), [28, 29, 30, 31, 1, 2, 3]);
  assert.deepEqual(days[6].events.map(e => e.id), ["Sunday early", "Sunday later"]);
  assert.deepEqual(days[4].events.map(e => e.id), ["Friday"]);
  assert.equal(days[3].isToday, true);
  assert.equal(days[2].isPast, true);
  assert.equal(days.flatMap(d => d.events).length, 3);
});

test("Sunday to Monday rollover switches to the next seven local dates", () => {
  const events = [event("last minute", local(2027, 1, 3, 23, 59)), event("midnight", local(2027, 1, 4))];
  assert.equal(calendarWeek(events, local(2027, 1, 3, 23, 59))[6].events[0].id, "last minute");
  const days = calendarWeek(events, local(2027, 1, 4));
  assert.equal(days[0].isToday, true);
  assert.deepEqual(days[0].events.map(e => e.id), ["midnight"]);
  assert.equal(days.flatMap(d => d.events).length, 1);
});

test("day boundaries follow the local calendar even across daylight saving transitions", () => {
  const days = calendarWeek([event("Sunday", local(2026, 3, 29, 23, 59))], local(2026, 3, 29, 12));
  assert.equal(days[6].start, local(2026, 3, 29));
  assert.equal(days[6].end, local(2026, 3, 30));
  assert.equal(days[6].events.length, 1);
});
