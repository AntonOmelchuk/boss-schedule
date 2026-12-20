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
