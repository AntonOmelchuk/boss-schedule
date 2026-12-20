export const partyKey = (name) => name.trim().toLowerCase();

export function customParty(name, parties) {
  const trimmed = name.trim();
  if (!trimmed || trimmed.length > 128 || parties.some((p) => partyKey(p.name) === partyKey(trimmed))) return null;
  return { id: `custom:${partyKey(trimmed)}`, name: trimmed, active: true, custom: true };
}

// New roster entries start checked for loot draws and unchecked for tournament setup.
export function buildPartyOptions(roster, previous, { selectNew = true } = {}) {
  const selected = new Map(previous.map(({ name, active }) => [partyKey(name), active]));
  const official = new Map();
  for (const row of roster) {
    if (row?.status !== "active" || typeof row.name !== "string") continue;
    const name = row.name.trim();
    const key = partyKey(name);
    if (!key || official.has(key)) continue;
    official.set(key, { id: `cp:${key}`, name, active: selected.get(key) ?? selectNew });
  }
  // A retry can promote a manually added CP to an official entry without losing its selection.
  const custom = previous.filter((party) => party.custom && !official.has(partyKey(party.name)));
  return [...official.values(), ...custom];
}
