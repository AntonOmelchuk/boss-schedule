const isCustomId = (id) => typeof id === "string" && id.startsWith("custom:");

// A draw is one result set. Saving individual lots could restore an incomplete draw.
export function persistedLoot({ lots, parties = [], results = [] }) {
  const hasCustomRolls = results.some(({ winnerPartyId, rolls }) =>
    isCustomId(winnerPartyId) || Object.keys(rolls ?? {}).some(isCustomId),
  );
  return {
    lots,
    parties: parties.filter((party) => !party.custom && !isCustomId(party.id)),
    results: hasCustomRolls ? [] : results,
  };
}
