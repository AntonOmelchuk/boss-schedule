export const MAX_LOCATION_LENGTH = 240;

export function isClanHall(event) {
  return event?.category === "ch" || event?.type === "ch";
}

export function hallLocation(event) {
  return isClanHall(event) && typeof event.location === "string"
    ? event.location.trim().slice(0, MAX_LOCATION_LENGTH) : "";
}

export function holdingChanges(event, owner, relation, location) {
  const changes = {};
  const nextOwner = owner.trim() || "NPC";
  if (nextOwner !== (event.owner || "NPC")) changes.owner = nextOwner;
  if (relation !== (event.relation || "neutral")) changes.relation = relation;
  if (isClanHall(event)) {
    const nextLocation = location.trim().slice(0, MAX_LOCATION_LENGTH);
    if (nextLocation !== hallLocation(event)) changes.location = nextLocation || null;
  }
  return changes;
}
