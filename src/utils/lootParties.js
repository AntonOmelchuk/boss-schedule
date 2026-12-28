const isCustomId = (id) => typeof id === "string" && id.startsWith("custom:");

// A draw is one result set. Saving individual lots could restore an incomplete draw.
export function persistedLoot({ lots, parties = [], results = [], draw = null, savedDrawId = null, drawTest = false }) {
  const hasCustomRolls = results.some(({ winnerPartyId, rolls }) =>
    isCustomId(winnerPartyId) || Object.keys(rolls ?? {}).some(isCustomId),
  );
  const sessionOnly = hasCustomRolls || drawTest;
  return {
    lots,
    parties: parties.filter((party) => !party.custom && !isCustomId(party.id)),
    results: sessionOnly ? [] : results,
    draw: sessionOnly ? null : draw,
    savedDrawId: sessionOnly ? null : savedDrawId,
  };
}
