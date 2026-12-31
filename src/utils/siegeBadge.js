import { nameKey } from "./allianceDirectory.js";
import { participantLists } from "./siegeParticipants.js";

// Use the already loaded Respawn events; count a clan once per upcoming castle.
export function siegeBadgeSnapshot(events, now = Date.now()) {
  return Object.fromEntries(events
    .filter(({ id, ts, participants }) => typeof id === "string" && id &&
      Number.isSafeInteger(ts) && ts > now && participants)
    .map(({ id, ts, participants }) => {
      const { alliance, enemy } = participantLists(participants);
      return [id, { ts, ids: [...new Set([...alliance, ...enemy].map(nameKey))].sort() }];
    }));
}
