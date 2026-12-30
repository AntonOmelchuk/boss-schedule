import { isClanHall } from "./clanHall.js";

export const nameKey = (name) => (name || "").trim().toLowerCase();

export function liveRoster(parties, entries) {
  // The API snapshot can predate the latest Firebase edit or removal.
  const sheet = parties.filter((party) => !party.manual);
  const names = new Set(sheet.map(({ name }) => nameKey(name)));
  for (const { name, manualRoster } of entries) {
    if (!manualRoster || names.has(nameKey(name))) continue;
    names.add(nameKey(name));
    sheet.push({ ...manualRoster, name, manual: true });
  }
  return sheet.sort((a, b) => a.name.localeCompare(b.name));
}

export function manualDetails(record) {
  const data = record?.manualRoster;
  if (!["active", "seasonal"].includes(data?.status)) return null;
  const clean = (value) => typeof value === "string" ? value.trim().slice(0, 128) : "";
  return { status: data.status, clan: clean(data.clan), leader: clean(data.leader),
    party_class: clean(data.party_class) };
}

export function updatedCpRecord(record, url, draft) {
  const next = typeof record === "object" && record ? { ...record, url } : { url };
  if (draft.removeManual) delete next.manualRoster;
  else if (draft.manualRoster) next.manualRoster = manualDetails(draft);
  return next;
}

export function rosterEntries(parties, saved) {
  const links = new Map(saved.map((entry) => [nameKey(entry.name), entry]));
  return parties.map((party) => {
    const record = links.get(nameKey(party.name));
    return { ...party, url: record?.url || "", record };
  });
}

export function eventLabel(key, event) {
  const name = event.event || key;
  if (event.category === "siege") return name.replace(/^siege(?:\s*:\s*|\s+)/i, "") || name;
  if (isClanHall(event)) return name.replace(/^ch(?:\s*:\s*|\s+)/i, "") || name;
  return name;
}

export function eventGroups(events) {
  const groups = { epic: [], siege: [], ch: [], other: [] };
  for (const [key, event] of Object.entries(events)) {
    if (!event) continue;
    const category = isClanHall(event) ? "ch" : Object.hasOwn(groups, event.category) ? event.category : "other";
    groups[category].push({ key, label: eventLabel(key, event), owner: event.owner || "NPC" });
  }
  for (const rows of Object.values(groups)) rows.sort((a, b) => a.label.localeCompare(b.label));
  return groups;
}

export function allianceProfiles(saved) {
  return Object.fromEntries(Object.entries(saved).filter(([, clan]) => !clan?.enemy));
}

// Include previously saved enemies even after they lose their last holding.
export function enemyDirectory(events, saved) {
  const rows = new Map();
  for (const [id, clan] of Object.entries(saved)) {
    if (!clan?.enemy) continue;
    const name = clan.name || id;
    rows.set(nameKey(name), { ...clan, name, id });
  }
  for (const event of Object.values(events)) {
    if (event?.relation !== "enemy" || !(isClanHall(event) || (event.category || event.type) === "siege")) continue;
    const owner = event.owner?.trim();
    if (!owner || nameKey(owner) === "npc" || [...rows.values()].some((row) => ownsHolding(row, owner))) continue;
    const existing = Object.entries(saved).find(([id, clan]) => ownsHolding({ name: id, ...clan }, owner));
    const row = existing ? { name: existing[0], ...existing[1], id: existing[0] } : { name: owner };
    rows.set(nameKey(row.name), row);
  }
  return [...rows.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function clanDirectory(parties, saved) {
  const rows = new Map();
  for (const [id, clan] of Object.entries(saved)) {
    const name = clan.name || id;
    rows.set(nameKey(name), { ...clan, id, name, count: 0 });
  }
  for (const party of parties) {
    if (party.status !== "active" || !party.clan) continue;
    const key = nameKey(party.clan);
    const entry = rows.get(key) || { name: party.clan, count: 0 };
    entry.count++;
    rows.set(key, entry);
  }
  return [...rows.values()].sort((a, b) =>
    Number(!a.count) - Number(!b.count) || a.name.localeCompare(b.name));
}

export function validClanName(name) {
  return Boolean(name.trim()) && name.length <= 128 && nameKey(name) !== "npc" &&
    !/[.#$[\]/]/u.test(name) && ![...name].some((ch) => ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127);
}

export { validCrest } from "./clanCrests.js";

export function ownsHolding(clan, owner) {
  return Boolean(owner) && [clan.name, clan.displayName].some((name) => nameKey(name) === nameKey(owner));
}

export function ownedKeys(clan, events) {
  return Object.keys(events).filter((key) => ["siege", "ch"].includes(events[key]?.category) &&
    ownsHolding(clan, events[key].owner));
}

// Only explicit ownership changes touch events. Never write an event object or its timing fields.
export function clanChanges(clan, draft, selected, events, profileOnly = false) {
  const updates = {};
  const changes = [];
  const id = clan.id || draft.name;
  for (const field of ["name", "leader", "displayName", "crest", "allyCrest"]) {
    if ((!clan.id && field === "name") || (clan[field] || "") !== draft[field]) {
      updates[`clans/${id}/${field}`] = draft[field] || null;
    }
  }
  for (const field of ["crestMode", "combinedCrest"]) {
    if (!Object.hasOwn(draft, field)) continue;
    const value = field === "crestMode" && draft[field] !== "combined" ? null : draft[field] || null;
    if ((clan[field] || null) !== value) updates[`clans/${id}/${field}`] = value;
  }
  if (profileOnly) {
    if (!clan.id) updates[`clans/${id}/enemy`] = true;
    return { updates, changes };
  }
  const before = ownedKeys(clan, events);
  const owner = draft.displayName || draft.name;
  for (const key of new Set([...before, ...selected])) {
    const event = events[key];
    if (!event || !["siege", "ch"].includes(event.category)) continue;
    const keep = selected.includes(key);
    if (before.includes(key) && keep && owner === (clan.displayName || clan.name)) continue;
    const next = keep ? owner : "NPC";
    if (event.owner === next && event.relation === (keep ? "alliance" : "neutral")) continue;
    updates[`regroups/events/${key}/owner`] = next;
    updates[`regroups/events/${key}/relation`] = keep ? "alliance" : "neutral";
    changes.push(`${eventLabel(key, event)} · ${event.owner || "NPC"} → ${next}`);
  }
  return { updates, changes };
}
