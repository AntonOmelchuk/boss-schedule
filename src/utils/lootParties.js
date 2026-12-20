// The sheet status controls eligibility. The local checkbox only controls this draw.
export function buildLootParties(roster, previous) {
  const key = (name) => name.trim().toLowerCase();
  const selected = new Map(previous.map(({ name, active }) => [key(name), active]));
  return roster
    .filter(({ status }) => status === "active")
    .map(({ name }) => ({
      id: `cp:${key(name)}`,
      name,
      active: selected.get(key(name)) ?? true,
    }));
}
