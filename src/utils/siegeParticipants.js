import { nameKey } from "./allianceDirectory.js";

export const participantSides = ["alliance", "enemy"];

function names(value) {
  const entries = typeof value === "string" ? value.split(/[\n,;]+/) : value;
  if (!Array.isArray(entries)) return [];
  const unique = new Map();
  for (const entry of entries) {
    if (typeof entry !== "string") continue;
    const key = nameKey(entry);
    if (key && !unique.has(key)) unique.set(key, entry.trim());
  }
  return [...unique.values()];
}

export function participantLists(value) {
  return { alliance: names(value?.alliance), enemy: names(value?.enemy) };
}

// A closed registration belongs to one scheduled siege, not to the holding forever.
export function registrationIsClosed(value, occurrence) {
  return Number.isSafeInteger(occurrence) && occurrence > 0 && value?.registrationClosedFor === occurrence;
}

export function hasParticipantInfo(lists) {
  return lists.registrationClosed || participantSides.some((side) => lists[side].length > 0);
}

export function participantEdit(saved, draft, occurrence) {
  const before = participantLists(saved);
  const lists = participantLists(draft);
  const allies = new Set(lists.alliance.map(nameKey));
  const conflict = lists.enemy.find((name) => allies.has(nameKey(name)));
  const changes = {};
  for (const side of participantSides) {
    if (JSON.stringify(lists[side]) !== JSON.stringify(before[side])) {
      changes[`siegeParticipants/${side}`] = lists[side].length ? lists[side] : null;
    }
  }
  const wasClosed = registrationIsClosed(saved, occurrence);
  const registrationDraft = draft?.registration;
  const registrationClosed = registrationDraft?.occurrence === occurrence &&
    Number.isSafeInteger(occurrence) && occurrence > 0 && typeof registrationDraft.closed === "boolean"
    ? registrationDraft.closed : wasClosed;
  if (registrationClosed !== wasClosed) {
    changes["siegeParticipants/registrationClosedFor"] = registrationClosed ? occurrence : null;
  }
  return { lists, conflict, changes, registrationClosed };
}

// Confirm the persisted participant lists without sending ownership or list writes.
export function participantRefreshPatch(edit, timestamp) {
  if (edit.conflict || Object.keys(edit.changes).length) return null;
  return { "siegeParticipants/updatedAt": timestamp };
}
