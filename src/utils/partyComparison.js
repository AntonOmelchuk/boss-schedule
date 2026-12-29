import { EVENT_FIELDS } from "./partyAttendance.js";
import { matchParty, partyBreakdown, partySummary } from "./partyDetails.js";
import { partyLoot } from "./partyLoot.js";

// Muted, distinct tones for CP chips, bars and trend lines on dark surfaces.
export const COLORS = ["#7fa9c5", "#aa9acb", "#c5aa76", "#7eaf9c", "#c88f9b"];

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
