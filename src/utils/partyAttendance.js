export const EVENT_FIELDS = new Set(["date", "action", "event_label", "total_players"]);
export const FULL_PARTY_SIZE = 9;
const MIN_EVENTS_FOR_PRIORITY = 10;

export const PERIODS = [7, 30, 90, 0];
const DAY = 86400000;
const isoDay = (ms) => new Date(ms).toISOString().slice(0, 10);

export function attendancePeriod({ timeline, event_dates: dates }, days, now = Date.now()) {
  // Older cached responses have no calendar dates. Never label those totals as a specific period.
  const available = dates?.length === timeline.length && dates.some(Boolean);
  const period = available ? days : 0;
  const start = period ? isoDay(now - (period - 1) * DAY) : null;
  const end = isoDay(now);
  const events = period
    ? timeline.filter((_, i) => dates[i] && dates[i] >= start && dates[i] <= end)
    : timeline;

  return { available, period, start, end, events, ...buildPartyRankings(events) };
}

export const buildPartyRankings = (timeline = []) => {
  const parties = new Map();

  let peak = null;
  let turnout = 0;

  // Discover CPs as they appear. A missing key on an earlier event is not a filter.
  for (const event of timeline) {
    const players = Number(event.total_players) || 0;
    turnout += players;
    if (!peak || players > peak.players) peak = { players, label: event.event_label };
    for (const cpName of Object.keys(event)) {
      if (EVENT_FIELDS.has(cpName)) continue;

      const count = Number(event[cpName]);
      if (!Number.isFinite(count) || count <= 0) continue;
      let party = parties.get(cpName);
      if (!party) {
        party = { cpName, attendedEvents: 0, fullPartyCount: 0, players: 0 };
        parties.set(cpName, party);
      }

      party.attendedEvents += 1;
      party.players += count;
      if (count >= FULL_PARTY_SIZE) party.fullPartyCount += 1;
    }
  }

  const totalEvents = timeline.length;
  let mvp = null;
  for (const party of parties.values()) {
    if (!mvp || party.players > mvp.players) mvp = party;
  }
  const rows = Array.from(parties.values(), ({ cpName, attendedEvents, fullPartyCount, players }) => ({
    cpName,
    attendedEvents,
    fullPartyCount,
    totalEvents,
    fullPartyRate: Math.round((fullPartyCount / attendedEvents) * 100),
    avgOnline: Math.round((players / attendedEvents) * 10) / 10,
    attendanceRate: Math.round((attendedEvents / totalEvents) * 100),
  }));

  // Small samples remain visible below CPs with at least ten attended events.
  const priority = (party) => Number(party.attendedEvents >= MIN_EVENTS_FOR_PRIORITY);
  return {
    summary: {
      totalEvents,
      peak,
      mvp: mvp?.cpName,
      avgTurnout: totalEvents ? Math.round((turnout / totalEvents) * 10) / 10 : 0,
    },
    partyNames: [...parties.keys()],
    performance: Array.from(parties.values(), ({ cpName, players }) => ({ cpName, players })),
    fullParty: [...rows].sort((a, b) => b.fullPartyCount - a.fullPartyCount || b.fullPartyRate - a.fullPartyRate),
    averageOnline: [...rows].sort((a, b) =>
      priority(b) - priority(a) || b.avgOnline - a.avgOnline || b.attendedEvents - a.attendedEvents,
    ),
    consistency: [...rows].sort((a, b) => b.attendanceRate - a.attendanceRate || b.avgOnline - a.avgOnline),
  };
};

const normalizeParty = (name) => (name ?? "").toLowerCase().replace(/\s+/g, "");

export function isMyParty(name, mine) {
  const key = normalizeParty(mine);
  return Boolean(key) && normalizeParty(name) === key;
}

// Assign ranks before searching so medals, tier labels and positions remain stable.
export function rankedMatches(rows, { query, mine, onlyMine }) {
  const search = normalizeParty(query);
  return rows.flatMap((row, index) => {
    const name = row.cpName ?? row.cp_name;
    const own = isMyParty(name, mine);
    if (onlyMine ? !own : !normalizeParty(name).includes(search)) return [];
    return [{ ...row, index, own }];
  });
}

export function byEfficiency(rows) {
  const qualified = ({ attendedEvents }) => Number(attendedEvents >= MIN_EVENTS_FOR_PRIORITY);
  return [...rows].sort((a, b) =>
    qualified(b) - qualified(a) ||
    b.fullPartyCount / b.attendedEvents - a.fullPartyCount / a.attendedEvents ||
    b.attendedEvents - a.attendedEvents,
  );
}
