const partyTypes = new Map([
  ["nukers", "MAGES"],
  ["mages", "MAGES"],
  ["archers", "ARCHERS"],
  ["warlords", "STOPPERS"],
  ["stoppers", "STOPPERS"],
  ["dominators", "DOMINATORS"],
]);

const normalize = (value) => value.trim().toLowerCase();

// Derive the board without overwriting Firebase or reusing outdated clan assignments.
export function resolveRoster(parties, clans, metadata) {
  const crests = new Map(Object.entries(clans).map(([id, clan]) => [normalize(clan.name || id), clan]));
  const saved = new Map(Object.entries(metadata).map(([name, meta]) => [normalize(name), { name, meta }]));
  const cpList = [];
  const clansMap = Object.create(null);
  const cpMetaMap = Object.create(null);
  for (const party of parties) {
    if (party.status !== "active") continue;
    const { name, clan, leader, party_class: partyClass } = party;
    const existing = saved.get(normalize(name));
    const clanId = clan ? `sheet:${normalize(clan)}` : null;
    if (clanId) {
      const crest = crests.get(normalize(clan));
      clansMap[clanId] ??= { name: clan, crest: crest?.crest, allyCrest: crest?.allyCrest };
    }
    cpList.push(name);
    cpMetaMap[name] = {
      leader,
      clan_id: clanId,
      party_class: partyClass,
      party_type: partyTypes.get(normalize(partyClass)) || "UNKNOWN",
      members_count: existing?.meta.members_count ?? 9,
      firebaseKey: existing?.name || name,
    };
  }
  return { cpList, clansMap, cpMetaMap };
}
