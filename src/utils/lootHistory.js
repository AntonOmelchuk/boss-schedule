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
