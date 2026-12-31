import { EVENT_FIELDS, FULL_PARTY_SIZE, isMyParty, PERIODS } from "./partyAttendance.js";

const DAY = 86400000;

// Rankings use only members who attended at least one event in the selected period.
export function membersWithAttendance(members) {
  return members.filter((member) => member.attended_events > 0);
}

export function periodDays(value) {
  return PERIODS.find((days) => String(days) === value) ?? 30;
}

export function matchParty(names, name) {
  const exact = names.find((item) => item === name);
  if (exact) return exact;
  const matches = names.filter((item) => isMyParty(item, name));
  return matches.length === 1 ? matches[0] : undefined;
}

export function partyIdentity(name, stats, timeline) {
  const balances = stats.pareto.filter((row) => row.points > 0).sort((a, b) => b.points - a.points);
  const names = new Set();
  for (const event of timeline) {
    for (const key of Object.keys(event)) {
      if (!EVENT_FIELDS.has(key)) names.add(key);
    }
  }
  const ledger = balances.map((row) => row.cp_name);
  const columns = [...names];
  // Only accept a hyphenated alias when it cannot shadow a real CP name.
  const lookup = name.includes("-") && ![...columns, ...ledger].some((key) => isMyParty(key, name))
    ? name.replaceAll("-", " ") : name;
  const column = matchParty(columns, lookup);
  const balance = matchParty(ledger, lookup);
  const index = balances.findIndex((row) => row.cp_name === balance);
  return {
    name: column || balance || name, column, points: balances[index]?.points,
    rank: index >= 0 ? index + 1 : null,
  };
}

const percent = (part, total) => total ? Math.round(part * 100 / total) : null;
const mean = (total, n) => n ? Math.round(total * 10 / n) / 10 : null;

function measure(rows, column) {
  let players = 0;
  let attended = 0;
  let full = 0;
  for (const row of rows) {
    const count = Number(row[column]);
    if (!Number.isFinite(count) || count <= 0) continue;
    attended++;
    players += count;
    if (count >= FULL_PARTY_SIZE) full++;
  }
  return {
    attended, full, total: rows.length, missed: rows.length - attended,
    attendance: percent(attended, rows.length), online: mean(players, attended), efficiency: percent(full, attended),
  };
}

// Use two adjacent UTC windows, including all events on each boundary date.
export function partySummary(history, window, column) {
  if (!column || !window.events.length) return null;
  const current = measure(window.events, column);
  if (!window.period) return { current };
  const end = Date.parse(window.start) - DAY;
  const previousStart = new Date(end - (window.period - 1) * DAY).toISOString().slice(0, 10);
  const previousEnd = new Date(end).toISOString().slice(0, 10);
  const previous = measure(history.timeline.filter((_, i) => {
    const day = history.event_dates[i];
    return day >= previousStart && day <= previousEnd;
  }), column);
  const first = history.event_dates.find(Boolean);
  // A new CP or a truncated import has no reliable comparison baseline.
  if (first > previousStart || !previous.attended) return { current };
  return { current, previous, previousStart, previousEnd };
}

export function trend(current, previous, key) {
  if (current[key] == null || previous?.[key] == null) return null;
  return Math.round((current[key] - previous[key]) * 10) / 10;
}

const bucket = () => ({ total: 0, attended: 0, players: 0, alliance: 0, parties: 0 });

export function partyBreakdown(history, window, column) {
  const labels = new Map(history.timeline.map((row, i) => [row, history.event_dates?.[i]]));
  const types = new Map();
  const days = new Map();
  const weekdays = Array.from({ length: 7 }, bucket);
  const events = window.events.map((row) => {
    const count = Math.max(0, Number(row[column]) || 0);
    const day = labels.get(row);
    const action = row.action || "—";
    if (!types.has(action)) types.set(action, bucket());
    const groups = [types.get(action)];
    if (day) {
      if (!days.has(day)) days.set(day, bucket());
      groups.push(days.get(day), weekdays[(new Date(day).getUTCDay() + 6) % 7]);
      const daily = days.get(day);
      for (const name of window.partyNames) {
        if (row[name] > 0) {
          daily.alliance += Number(row[name]);
          daily.parties++;
        }
      }
    }
    for (const group of groups) {
      group.total++;
      group.players += count;
      if (count > 0) group.attended++;
    }
    return { action, date: day || row.date, count };
  });
  const daily = Array.from(days, ([date, g]) => ({
    date, attendance: percent(g.attended, g.total), attended: g.attended, total: g.total,
    online: mean(g.players, g.attended), average: mean(g.alliance, g.parties),
  }));
  const rate = (g) => ({ ...g, rate: percent(g.attended, g.total) });
  return {
    daily, events: events.reverse(), weekdays: weekdays.map(rate),
    types: Array.from(types, ([name, g]) => ({ name, ...rate(g) })).sort((a, b) => b.total - a.total),
  };
}
