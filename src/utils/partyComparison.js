import { EVENT_FIELDS } from "./partyAttendance.js";
import { matchParty, partyBreakdown, partySummary } from "./partyDetails.js";
import { partyLoot } from "./partyLoot.js";

// Inspired by the existing Maximum Attendance Streak gradients, with lighter line accents.
export const COMPARISON_PALETTE = [
  { color: "#d985a0", from: "#4c0519", to: "#a82d53" },
  { color: "#83a5ed", from: "#172554", to: "#3157b8" },
  { color: "#72c2a9", from: "#022c22", to: "#16866b" },
  { color: "#dfbc57", from: "#946711", to: "#d3a51d" },
  { color: "#b29ae7", from: "#1e1b4b", to: "#8050cf" },
];
export const COLORS = COMPARISON_PALETTE.map(({ color }) => color);

export function comparisonGradient(index) {
  const { from, to } = COMPARISON_PALETTE[index];
  return `linear-gradient(to right, ${from}, ${to})`;
}

export function comparisonOptions(timeline) {
  const columns = new Set();
  for (const row of timeline) {
    for (const key of Object.keys(row)) if (!EVENT_FIELDS.has(key)) columns.add(key);
  }
  return [...columns].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
}

export function comparisonSelection(names, search) {
  const selected = new Set();
  for (const raw of new URLSearchParams(search).getAll("cp")) {
    const name = matchParty(names, raw);
    if (name) selected.add(name);
    if (selected.size === COLORS.length) break;
  }
  return [...selected];
}

export function comparisonLink(names, period) {
  const params = new URLSearchParams({ days: period });
  for (const name of names) params.append("cp", name);
  return `/statistics?${params}#compare`;
}

export function compareParties(names, history, period, epic) {
  const ledger = epic?.cp_distribution.map((row) => row.cp_name);
  const parties = names.map((name, index) => {
    const key = ledger && matchParty(ledger, name);
    const loot = epic && partyLoot(epic.all_farmed_epics, key, period);
    const breakdown = partyBreakdown(history, period, name);
    return {
      name, color: COLORS[index], ...partySummary(history, period, name)?.current,
      daily: breakdown.daily, types: breakdown.types,
      items: loot?.items.length, value: loot?.total, undated: loot?.undated,
    };
  });

  // All CPs use the same event window, including days and bosses they missed.
  const daily = parties[0].daily.map(({ date }, i) => ({
    date, values: parties.map((party) => party.daily[i].online),
  }));
  const types = parties[0].types.map(({ name, total }, i) => ({
    name, total, rates: parties.map((party) => party.types[i]),
  }));
  return { parties, daily, types };
}
