const EVENT_FIELDS = new Set(["date", "action", "event_label", "total_players"]);
const FULL_PARTY_SIZE = 9;
const MIN_EVENTS_FOR_PRIORITY = 10;

export const buildPartyRankings = (timeline = []) => {
  const parties = new Map();

  // Discover CPs as they appear. A missing key on an earlier event is not a filter.
  for (const event of timeline) {
    for (const cpName of Object.keys(event)) {
      if (EVENT_FIELDS.has(cpName)) continue;

      let party = parties.get(cpName);
      if (!party) {
        party = { cpName, attendedEvents: 0, fullPartyCount: 0, players: 0 };
        parties.set(cpName, party);
      }

      const count = Number(event[cpName]);
      if (!Number.isFinite(count) || count <= 0) continue;
      party.attendedEvents += 1;
      party.players += count;
      if (count >= FULL_PARTY_SIZE) party.fullPartyCount += 1;
    }
  }

  const totalEvents = timeline.length;
  const rows = Array.from(parties.values(), ({ cpName, attendedEvents, fullPartyCount, players }) => ({
    cpName,
    attendedEvents,
    fullPartyCount,
    totalEvents,
    fullPartyRate: attendedEvents ? Math.round((fullPartyCount / attendedEvents) * 100) : 0,
    avgOnline: attendedEvents ? Math.round((players / attendedEvents) * 10) / 10 : 0,
    attendanceRate: Math.round((attendedEvents / totalEvents) * 100),
  }));

  // Small samples remain visible below CPs with at least ten attended events.
  const priority = (party) => Number(party.attendedEvents >= MIN_EVENTS_FOR_PRIORITY);
  return {
    fullParty: [...rows].sort((a, b) => b.fullPartyCount - a.fullPartyCount || b.fullPartyRate - a.fullPartyRate),
    averageOnline: [...rows].sort((a, b) =>
      priority(b) - priority(a) || b.avgOnline - a.avgOnline || b.attendedEvents - a.attendedEvents,
    ),
    consistency: [...rows].sort((a, b) => b.attendanceRate - a.attendanceRate || b.avgOnline - a.avgOnline),
  };
};
