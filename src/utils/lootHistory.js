// Snapshot the exact participants at roll time, independent of later roster changes.
export function createLootDraw(parties, results, id = globalThis.crypto.randomUUID()) {
  if (!parties.length || !results.length || parties.some((party) => party.custom)) return null;
  return {
    id,
    mode: "classic",
    participants: parties.map((party) => party.name),
    lots: results.map((result) => ({
      winner: result.winnerPartyName,
      items: result.items.map(({ name, count }) => ({ name, count })),
      description: result.customText,
    })),
  };
}

export function indexLootStats(parties) {
  return new Map(parties.map(({ name, played, won }) => [name.trim().toLowerCase(), { played, won }]));
}

// Analytics always counts both distribution modes; the History tab can filter individual draws.
export function buildLootHistoryQuery(filters, offset, view) {
  const mode = view === "analytics" ? "all" : filters.mode;
  const query = new URLSearchParams({ scope: filters.scope, mode, offset });
  for (const key of ["cp", "start", "end"]) {
    if (filters[key]) query.set(key, filters[key]);
  }
  return query;
}
