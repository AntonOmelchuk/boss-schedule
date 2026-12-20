export const partyKey = (name) => name.trim().toLowerCase();

export function customParty(name, parties) {
  const trimmed = name.trim();
  if (!trimmed || trimmed.length > 128 || parties.some((p) => partyKey(p.name) === partyKey(trimmed))) return null;
  return { id: `custom:${partyKey(trimmed)}`, name: trimmed, active: true, custom: true };
}

// Keep locally added CPs until removed, cleared, or promoted to the official roster.
export function buildLootParties(roster, previous) {
  const selected = new Map(previous.map(({ name, active }) => [partyKey(name), active]));
  const official = roster
    .filter(({ status }) => status === "active")
    .map(({ name }) => ({
      id: `cp:${partyKey(name)}`,
      name,
      active: selected.get(partyKey(name)) ?? true,
    }));
  const keys = new Set(official.map(({ name }) => partyKey(name)));
  return [...official, ...previous.filter((party) => party.custom && !keys.has(partyKey(party.name)))];
}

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
